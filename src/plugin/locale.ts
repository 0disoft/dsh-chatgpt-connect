import ko from "./locale-ko.ts";
import en from "./locale-en.ts";
import zhHans from "./locale-zh-Hans.ts";
import hi from "./locale-hi.ts";
import es from "./locale-es.ts";
import fr from "./locale-fr.ts";
export const languages = {
  ko: "한국어",
  en: "EN",
  "zh-Hans": "简体中文",
  hi: "हिन्दी",
  es: "Español",
  fr: "Français",
} as const;
export type Locale = keyof typeof languages;
export function resolveLocale(value = ""): Locale {
  const base = value
    .trim()
    .toLowerCase()
    .split(/[-_.@]/)[0];
  if (base === "zh") return "zh-Hans";
  if (base === "ko" || base === "hi" || base === "es" || base === "fr")
    return base;
  return "en";
}
export type MessageKey = keyof typeof en;
export const translations = {
  ko,
  en,
  "zh-Hans": zhHans,
  hi,
  es,
  fr,
} satisfies Record<Locale, Record<MessageKey, string>>;
const singular: Partial<Record<MessageKey, MessageKey>> = {
  "usage.days": "usage.days.one",
  "models.tokens": "models.tokens.one",
  "usage.unreported": "usage.unreported.one",
};
type ParametersFor<K extends MessageKey> =
  (typeof en)[K] extends `${string}{limit}${string}`
    ? [count: number, limit: number]
    : (typeof en)[K] extends `${string}{n}${string}`
      ? [value: string | number]
      : [];
export function translator(locale: Locale) {
  const plural = new Intl.PluralRules(locale);
  const numbers = new Intl.NumberFormat(locale);
  return Object.assign(
    <K extends MessageKey>(key: K, ...[n, limit]: ParametersFor<K>) => {
      const one = singular[key];
      const variant =
        one && typeof n === "number" && plural.select(n) === "one" ? one : key;
      const text = translations[locale][variant];
      return n === undefined
        ? text
        : text
            .replaceAll("{n}", () =>
              typeof n === "number" ? numbers.format(n) : n,
            )
            .replaceAll("{limit}", () =>
              limit === undefined ? "" : numbers.format(limit),
            );
    },
    { locale },
  );
}
export function diagnosticLabels(t: ReturnType<typeof translator>) {
  const labels = {
    installation: t("checks.installation"),
    compatibility: t("checks.compatibility"),
    provider: t("checks.provider"),
    keyring: t("checks.keyring"),
    login: t("diagnostics.signIn"),
    models: t("checks.models"),
  };
  const statuses = {
    ok: t("checks.passed"),
    failed: t("checks.failed"),
    skipped: t("checks.skipped"),
    unknown: t("setup.unknown"),
    configured: t("checks.configured"),
  };
  const support: Record<string, string> = {
    verified: t("checks.verified"),
    experimental: t("checks.experimental"),
    unverified: t("checks.unverified"),
    unsupported: t("checks.unsupported"),
  };
  return { labels, statuses, support };
}
