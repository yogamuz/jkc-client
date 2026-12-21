import { useEffect, useSyncExternalStore } from "react";
import { createDomTranslator } from "./domTranslator";

// Bahasa dashboard (setelah login): "id" (default) atau "en". Disimpan di browser.
const KEY = "jokicalm_lang";
const listeners = new Set();
let lang = (() => {
  try { return localStorage.getItem(KEY) === "en" ? "en" : "id"; } catch { return "id"; }
})();

export const setLanguage = (next) => {
  lang = next === "en" ? "en" : "id";
  try { localStorage.setItem(KEY, lang); } catch { /* storage tidak tersedia */ }
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useLanguage = () => useSyncExternalStore(subscribe, () => lang);

// Aktifkan terjemahan tampilan selama `enabled` (dipakai AdminApp saat user login).
export const useDomTranslation = (enabled) => {
  const current = useLanguage();
  const active = enabled && current === "en";
  useEffect(() => {
    if (!active) return;
    const translator = createDomTranslator(document.body);
    translator.start();
    const prevLang = document.documentElement.lang;
    document.documentElement.lang = "en";
    return () => {
      translator.stop();
      document.documentElement.lang = prevLang || "id";
    };
  }, [active]);
};
