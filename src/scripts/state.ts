import { TRANSLATIONS, type Lang, type TranslationKey } from "../data/i18n";

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let currentLang: Lang = "es";

export function getCurrentLang(): Lang {
  return currentLang;
}

export function setCurrentLang(lang: Lang): void {
  currentLang = lang;
}

export function t(key: TranslationKey): string {
  return TRANSLATIONS[currentLang]?.[key] ?? key;
}

// Hooks registrados por los módulos para sincronización desacoplada
type VoidCallback = () => void;

let renderSingleFrameCb: VoidCallback | null = null;
let syncProjectsLanguageCb: VoidCallback | null = null;
let syncContactLanguageCb: VoidCallback | null = null;
let refreshScrollTriggerCb: VoidCallback | null = null;

export function registerRenderSingleFrame(cb: VoidCallback): void {
  renderSingleFrameCb = cb;
}

export function triggerRenderSingleFrame(): void {
  renderSingleFrameCb?.();
}

export function registerSyncProjectsLanguage(cb: VoidCallback): void {
  syncProjectsLanguageCb = cb;
}

export function triggerSyncProjectsLanguage(): void {
  syncProjectsLanguageCb?.();
}

export function registerSyncContactLanguage(cb: VoidCallback): void {
  syncContactLanguageCb = cb;
}

export function triggerSyncContactLanguage(): void {
  syncContactLanguageCb?.();
}

export function registerRefreshScrollTrigger(cb: VoidCallback): void {
  refreshScrollTriggerCb = cb;
}

export function refreshScrollTrigger(delayMs = 0): void {
  if (!refreshScrollTriggerCb) return;
  if (delayMs > 0) {
    window.setTimeout(() => refreshScrollTriggerCb?.(), delayMs);
  } else {
    refreshScrollTriggerCb();
  }
}
