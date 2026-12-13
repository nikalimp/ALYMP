import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/400.css"; // цифры и метки
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { site } from "@/content/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CookieBanner } from "@/components/cookie-banner";
import { JsonLd } from "@/components/json-ld";
import { CartProvider } from "@/components/cart/cart-context";
import { LazyCartDrawer } from "@/components/cart/lazy-cart-drawer";
import { graph, orgSchema, personSchema, websiteSchema } from "@/lib/schema";
import { getProducts } from "@/lib/products";
import { categoryLabel, getLandings } from "@/lib/landings";
import { brandName } from "@/lib/brands";
import type { CatalogItemSummary } from "@/components/search-modal";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: site.locale, siteName: site.name, title: site.title, description: site.description, url: site.url, images: [{ url: "/og.png", width: 1200, height: 630 }] },
  robots: { index: true, follow: true },
  verification: { yandex: "ad72c0627040b5d9" },
};

// Команды Метрики сразу попадают в очередь. Сетевой скрипт загружается после первого кадра.
const metrikaScript = (id: number) => `
  (function () {
    const ym = window.ym = window.ym || function () {
      (ym.a = ym.a || []).push(arguments);
    };
    ym.l = Date.now();
    ym(${id}, "init", {
      ssr: true, webvisor: true, clickmap: true, referrer: document.referrer,
      url: location.href, accurateTrackBounce: true, trackLinks: true
    });
    const src = "https://mc.yandex.ru/metrika/tag.js?id=${id}";
    function load() {
      if (Array.from(document.scripts).some((script) => script.src === src)) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = src;
      document.head.appendChild(script);
    }
    function afterLoad() {
      if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1500 });
      else setTimeout(load, 0);
    }
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("pointerdown", load, { once: true, passive: true });
    window.addEventListener("keydown", load, { once: true });
  })();
`;

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const landingSlugs = new Set(getLandings().map((l) => l.slug));
  const catalogSummary: CatalogItemSummary[] = getProducts().map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    brandLabel: brandName[p.brand] ?? p.brand,
    category: p.category,
    categoryLabel: categoryLabel[p.category],
    priceEstimate: p.priceEstimate,
    status: p.status,
    hasLanding: landingSlugs.has(p.slug),
    summary: p.facts[0]?.text ?? `${brandName[p.brand] ?? p.brand} · ${categoryLabel[p.category]}`,
  }));

  return (
    <html lang={site.lang} suppressHydrationWarning>
      <head>
        {/* Шрифт текста — локально из public/fonts, кириллица предзагружается: быстрее первый экран (LCP) */}
        <link rel="preload" href="/fonts/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        {site.darkTheme && <script dangerouslySetInnerHTML={{ __html: themeScript }} />}
        {site.metrikaId > 0 && <script dangerouslySetInnerHTML={{ __html: metrikaScript(site.metrikaId) }} />}
        <JsonLd data={graph(websiteSchema, orgSchema, personSchema)} />
      </head>
      <body className="flex min-h-screen flex-col">
        {site.metrikaId > 0 && (
          <noscript><div><img src={`https://mc.yandex.ru/watch/${site.metrikaId}`} style={{ position: "absolute", left: "-9999px" }} alt="" /></div></noscript>
        )}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2">К содержанию</a>
        <CartProvider>
          <Header products={catalogSummary} />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <LazyCartDrawer catalog={catalogSummary} />
          <CookieBanner />
        </CartProvider>
      </body>
    </html>
  );
}
