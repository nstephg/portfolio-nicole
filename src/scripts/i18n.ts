import type { Lang, TranslationKey } from "../data/i18n";
import {
  getCurrentLang,
  reducedMotion,
  setCurrentLang,
  t,
  triggerSyncContactLanguage,
  triggerSyncProjectsLanguage,
} from "./state";
import { syncThemeAria } from "./theme";

let langFadeTimer: number | undefined;

export function initI18n(): void {
  const rootEl = document.documentElement;
  const langShells = Array.from(document.querySelectorAll<HTMLElement>("[data-lang-shell]"));
  const langToggle = document.querySelector<HTMLElement>("[data-lang-toggle]");
  const langOpts = Array.from(document.querySelectorAll<HTMLElement>("[data-lang-opt]"));
  const i18nNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-i18n]"));
  const catTrigger = document.querySelector<HTMLElement>("[data-cat-logo]");
  const scrollCue = document.querySelector<HTMLElement>("[data-scroll-cue]");
  const mobileToggle = document.querySelector<HTMLElement>("[data-mobile-toggle]");
  const navHighlight = document.querySelector<HTMLElement>("[data-nav-highlight]");

  function applyLanguage(lang: Lang, animate = false): void {
    const normalized: Lang = lang === "en" ? "en" : "es";
    setCurrentLang(normalized);
    rootEl.lang = normalized;
    document.title = t("page.title");

    if (langToggle) {
      langToggle.setAttribute("data-lang", normalized);
      langToggle.setAttribute("aria-label", t("aria.langSwitch"));
    }

    const commitText = () => {
      i18nNodes.forEach((el) => {
        const key = el.getAttribute("data-i18n") as TranslationKey | null;
        if (key) el.textContent = t(key);
      });
      document.querySelectorAll<HTMLElement>("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder") as TranslationKey | null;
        if (key) el.setAttribute("placeholder", t(key));
      });
      triggerSyncProjectsLanguage();
      triggerSyncContactLanguage();
    };

    if (animate && !reducedMotion.matches && langShells.length) {
      window.clearTimeout(langFadeTimer);
      langShells.forEach((shell) => shell.classList.add("is-lang-fade"));
      langFadeTimer = window.setTimeout(() => {
        commitText();
        langShells.forEach((shell) => shell.classList.remove("is-lang-fade"));
      }, 120);
    } else {
      commitText();
    }

    langOpts.forEach((opt) => {
      opt.classList.toggle("is-active", opt.dataset.langOpt === normalized);
    });

    catTrigger?.setAttribute("aria-label", t("aria.brand"));
    scrollCue?.setAttribute("aria-label", t("aria.scrollCue"));
    syncThemeAria();

    if (mobileToggle) {
      const menuOpen = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute(
        "aria-label",
        menuOpen ? t("aria.closeMenu") : t("aria.openMenu")
      );
    }
    if (navHighlight) navHighlight.style.opacity = "0";

    try {
      localStorage.setItem("nc-lang", normalized);
    } catch {
      // Ignora errores de almacenamiento en iframes restringidos
    }
  }

  let savedLang: Lang = "es";
  try {
    const storedLang = localStorage.getItem("nc-lang");
    if (storedLang === "en" || storedLang === "es") {
      savedLang = storedLang;
    }
  } catch {
    savedLang = "es";
  }

  applyLanguage(savedLang, false);

  langToggle?.addEventListener("click", () => {
    applyLanguage(getCurrentLang() === "es" ? "en" : "es", true);
  });
}
