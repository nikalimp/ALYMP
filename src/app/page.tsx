import Link from "next/link";
import { Container } from "@/components/container";
import { JsonLd } from "@/components/json-ld";
import { FaqList } from "@/components/faq";
import { ShowcaseCard, toShowcaseItem } from "@/components/showcase";
import { getProducts } from "@/lib/products";
import { getLanding } from "@/lib/landings";
import { faqSchema, graph, itemListSchema, orgId } from "@/lib/schema";
import { getNews, formatNewsDate } from "@/lib/news";
import { getPosts, formatDate } from "@/lib/posts";
import { brandName } from "@/lib/brands";
import { categories } from "@/content/catalog";

// Главная — витрина в духе apple.com (решение Ника 25.11.2026): белый первый экран, плитки на всю ширину
// с зазором 12 px. На главной — строго Топ-16 самых сильных флагманов (решение Ника 30.11.2026), все 41 моделей в /catalog/.
const FLAGSHIPS = ["roborock-saros-z70", "unitree-go2"];
const FEATURED = ["dreame-x50-ultra-complete", "aqara-hub-m3", "unitree-g1", "dreame-a2"];
const REST_TOP = [
  "ecovacs-deebot-x8-pro-omni",
  "petkit-purobot-ultra",
  "roborock-saros-10",
  "dreame-l50-ultra",
  "dreame-h15-pro",
  "aqara-doorbell-camera-hub-g410",
  "aqara-valve-controller-t1",
  "aqara-smart-lock-u300",
  "aqara-fp400",
  "aqara-panel-hub-s1-plus",
];
const RUBRIC = { cleaning: "Уборка", "smart-home": "Умный дом", robots: "Роботы и ИИ", guides: "Гайд" } as const;

const homeFaq = [
  { q: "Что можно выбрать в каталоге ALYMP?", a: "В каталоге собраны роботы-пылесосы, устройства для умного дома и роботы Unitree. На главной представлены флагманские модели." },
  { q: "Где сравнить модели роботов?", a: "Откройте раздел «Сравнения». Там собраны подборки, которые помогают выбрать модель по характеристикам и сценарию использования." },
  { q: "Как узнать, совместимы ли устройства для умного дома?", a: "Проверьте модели в разделе «Совместимость». Он помогает подобрать устройства и проверить, можно ли использовать их вместе." },
];

export default function Home() {
  const products = getProducts();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const item = (slug: string, big = false) => {
    const p = bySlug.get(slug);
    return p ? toShowcaseItem(p, getLanding(slug)?.tagline, big) : null;
  };
  const flagships = FLAGSHIPS.map((s) => item(s, true)).filter((x) => x !== null);
  const featured = FEATURED.map((s) => item(s)).filter((x) => x !== null);
  const rest = REST_TOP.map((s) => item(s)).filter((x) => x !== null);

  const news = getNews().slice(0, 3);
  const posts = getPosts().slice(0, 3);

  return (
    <div className="bg-surface text-foreground">
      <JsonLd data={graph({ "@type": "WebPage", author: { "@id": orgId } }, faqSchema(homeFaq), itemListSchema("Флагманы ALYMP", products.map((p) => ({ name: p.name, url: `/products/${p.slug}/` }))))} />

      <Container className="pb-8 pt-10 text-center sm:pt-14">
        <h1 className="mx-auto max-w-4xl text-[clamp(28px,3.4vw,44px)] font-semibold leading-tight tracking-[-0.03em] text-balance">
          Дом, который работает сам. <span className="text-muted-foreground">41 устройство: роботы и умный дом с гарантией в России, AR/VR и мониторы под заказ.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          ALYMP собирает технику для умного дома, уборки и работы с роботами. В каталоге можно сравнить флагманские модели, посмотреть их характеристики и подобрать устройства по совместимости. На роботов и умный дом действует гарантия в России. Для AR/VR и мониторов условия гарантии менеджер называет до оплаты.
        </p>
      </Container>

      <div className="grid gap-3 bg-muted p-3">
        <h2 className="px-4 py-3 text-center text-2xl font-semibold">Флагманские модели</h2>
        {flagships.map((f, i) => <ShowcaseCard key={f.slug} item={f} size="lg" priority={i === 0} />)}
        <div className="grid gap-3 md:grid-cols-2">
          {featured.map((f) => <ShowcaseCard key={f.slug} item={f} size="md" />)}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {rest.map((f) => <ShowcaseCard key={f.slug} item={f} size="sm" />)}
        </div>
      </div>

      <Container className="py-14 text-center">
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {Object.values(categories).map((c) => {
            const count = products.filter((p) => p.category === c.slug).length;
            return (
              <Link
                key={c.slug}
                href={`/catalog/${c.slug}/`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border bg-muted/60 px-4 text-sm font-medium text-foreground transition-colors duration-200 hover:border-foreground"
              >
                <span>{c.title}</span>
                <span className="font-mono text-xs text-muted-foreground tabular">{count}</span>
              </Link>
            );
          })}
        </div>
        <Link href="/catalog/" className="inline-flex min-h-11 items-center rounded-full border border-border-strong px-6 font-semibold transition-colors duration-200 hover:border-foreground">
          Весь каталог · {products.length} моделей
        </Link>
        <p className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <Link href="/brands/" className="underline underline-offset-4">Бренды</Link> ·{" "}
          <Link href="/compare/" className="underline underline-offset-4">Сравнения</Link> ·{" "}
          <Link href="/compatibility/" className="underline underline-offset-4">Совместимость</Link> ·{" "}
          <Link href="/scenarios/" className="underline underline-offset-4">Сценарии</Link> ·{" "}
          <Link href="/selector/" className="underline underline-offset-4">Подбор комплекта</Link> ·{" "}
          <Link href="/glossary/" className="underline underline-offset-4">Глоссарий</Link> ·{" "}
          <Link href="/about/" className="underline underline-offset-4">О магазине</Link>
        </p>
      </Container>

      <Container className="mx-auto max-w-3xl pb-14">
        <section aria-labelledby="home-faq">
          <h2 id="home-faq" className="mb-5 text-2xl font-semibold">Вопросы о каталоге</h2>
          <FaqList items={homeFaq} />
          <p className="mt-4 text-sm text-muted-foreground">Ответы подготовила <Link href="/about/" className="underline underline-offset-4">команда ALYMP</Link>.</p>
        </section>
      </Container>

      {/* Журнал: 3 последние новости и 3 статьи — плашки на светло-сером, внутри контейнера (решение Ника 26.11.2026) */}
      {(news.length > 0 || posts.length > 0) && (
        <Container className="pb-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
            {news.length > 0 && (
              <section aria-labelledby="home-news">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 id="home-news" className="text-[clamp(26px,3vw,36px)] font-semibold tracking-[-0.03em]">Новости</h2>
                  <Link href="/news/" className="text-sm text-foreground-2 underline underline-offset-4 hover:text-foreground">Все новости</Link>
                </div>
                <ul className="mt-6 grid gap-3">
                  {news.map((n) => (
                    <li key={n.slug}>
                      <Link href={`/news/${n.slug}/`} className="block bg-muted p-6 transition-colors duration-200 hover:bg-border">
                        <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">{brandName[n.brand] ?? n.brand} · <time dateTime={n.date}>{formatNewsDate(n.date)}</time></p>
                        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.01em]">{n.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-[15px] text-foreground-2">{n.description}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {posts.length > 0 && (
              <section aria-labelledby="home-blog">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 id="home-blog" className="text-[clamp(26px,3vw,36px)] font-semibold tracking-[-0.03em]">Статьи</h2>
                  <Link href="/blog/" className="text-sm text-foreground-2 underline underline-offset-4 hover:text-foreground">Весь блог</Link>
                </div>
                <ul className="mt-6 grid gap-3">
                  {posts.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/blog/${p.slug}/`} className="block bg-muted p-6 transition-colors duration-200 hover:bg-border">
                        <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">{RUBRIC[p.rubric]} · <time dateTime={p.date}>{formatDate(p.date)}</time></p>
                        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.01em]">{p.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-[15px] text-foreground-2">{p.description}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </Container>
      )}
    </div>
  );
}
