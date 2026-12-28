import { site } from "@/content/site";

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
  }
}

export function reachGoal(goal: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || !site.metrikaId || typeof window.ym !== "function") return;
  try {
    if (params) window.ym(site.metrikaId, "reachGoal", goal, params);
    else window.ym(site.metrikaId, "reachGoal", goal);
  } catch {
    // Счётчик может быть заблокирован расширением браузера
  }
}
