import { reducedMotion, t, triggerRenderSingleFrame } from "./state";

export const themeTransition = {
  value: 0, // 0 = dark, 1 = light
  from: 0,
  to: 0,
  startTime: 0,
  duration: 520,
  active: false,
};

const rootEl = document.documentElement;
let themeToggle: HTMLElement | null = null;

export function syncThemeAria(): void {
  if (!themeToggle) return;
  const isLight = rootEl.getAttribute("data-theme") === "light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? t("aria.toDark") : t("aria.toLight"));
}

export function applyTheme(theme: "light" | "dark", animate = true): void {
  const isLight = theme === "light";
  rootEl.setAttribute("data-theme", isLight ? "light" : "dark");
  syncThemeAria();

  const targetVal = isLight ? 1 : 0;
  if (!animate || reducedMotion.matches) {
    themeTransition.value = targetVal;
    themeTransition.from = targetVal;
    themeTransition.to = targetVal;
    themeTransition.active = false;
  } else {
    themeTransition.from = themeTransition.value;
    themeTransition.to = targetVal;
    themeTransition.startTime = performance.now();
    themeTransition.active = true;
  }

  triggerRenderSingleFrame();

  try {
    localStorage.setItem("nc-theme", isLight ? "light" : "dark");
  } catch {
    // Ignora errores de almacenamiento en iframes restringidos
  }
}

export function updateThemeUniform(now: number): number {
  if (!themeTransition.active) return themeTransition.value;
  const elapsed = now - themeTransition.startTime;
  const raw = Math.min(1, elapsed / themeTransition.duration);
  const eased = 1 - Math.pow(1 - raw, 3);
  themeTransition.value =
    themeTransition.from + (themeTransition.to - themeTransition.from) * eased;
  if (raw >= 1) {
    themeTransition.value = themeTransition.to;
    themeTransition.active = false;
  }
  return themeTransition.value;
}

export function initTheme(): void {
  themeToggle = document.querySelector<HTMLElement>("[data-theme-toggle]");

  let savedTheme: "light" | "dark" = "dark";
  try {
    const storedTheme = localStorage.getItem("nc-theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      savedTheme = storedTheme;
    }
  } catch {
    savedTheme = "dark";
  }

  applyTheme(savedTheme, false);

  themeToggle?.addEventListener("click", () => {
    const next = rootEl.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next, true);
  });
}
