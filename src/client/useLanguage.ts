import { translator, resolveLocale, type Locale } from "../plugin/locale.ts";
import { useEffect, useState, useMemo } from "react";
const languageKey = "dsh-chatgpt-connect.language";
export type HostLocale = {
  getLocale(): { active: string; locales: readonly { id: string }[] };
  subscribe(listener: () => void): () => void;
};
function savedLanguage() {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved) return resolveLocale(saved);
  } catch {}
}
function hostLanguage(host?: HostLocale) {
  const browser = resolveLocale(navigator.language);
  const snapshot = host?.getLocale();
  if (!snapshot) return browser;
  const active = resolveLocale(snapshot.active);
  // Harness may fall back to English when no language pack covers the browser.
  return active === "en" &&
    !snapshot.locales.some(({ id }) => resolveLocale(id) === browser)
    ? browser
    : active;
}
export function useLanguage(host?: HostLocale) {
  const [preference, setPreference] = useState(savedLanguage);
  const [automatic, setAutomatic] = useState(() => hostLanguage(host));
  useEffect(
    () => host?.subscribe(() => setAutomatic(hostLanguage(host))),
    [host],
  );
  function language(next?: Locale) {
    setPreference(next);
    try {
      if (next) localStorage.setItem(languageKey, next);
      else localStorage.removeItem(languageKey);
    } catch {}
  }
  const locale = preference ?? automatic;
  const t = useMemo(() => translator(locale), [locale]);
  return { t, preference, language };
}
