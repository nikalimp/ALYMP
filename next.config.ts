import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import type { NextConfig } from "next";

// Статический экспорт: папка out/ заливается на любой хостинг в РФ
// (Timeweb Cloud, REG.RU, Yandex Object Storage). Vercel из РФ работает нестабильно.
const nextConfig: NextConfig = {
  output: "export",
  // Контент не меняет номер всех HTML. При сборке без Git Next.js выберет свой ID.
  generateBuildId: () => {
    try {
      const code = execFileSync("git", ["rev-parse", "HEAD:./src", "HEAD:./package-lock.json", "HEAD:./next.config.ts"]);
      return createHash("sha256").update(code).digest("hex").slice(0, 20);
    } catch {
      return null;
    }
  },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
