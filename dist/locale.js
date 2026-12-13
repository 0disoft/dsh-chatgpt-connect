import ko from "./locale-ko.js";
import en from "./locale-en.js";
import zhHans from "./locale-zh-Hans.js";
import hi from "./locale-hi.js";
import es from "./locale-es.js";
import fr from "./locale-fr.js";
export const languages = {
    ko: "한국어",
    en: "EN",
    "zh-Hans": "简体中文",
    hi: "हिन्दी",
    es: "Español",
    fr: "Français",
};
export function resolveLocale(value = "") {
    const base = value
        .trim()
        .toLowerCase()
        .split(/[-_.@]/)[0];
    if (base === "zh")
        return "zh-Hans";
    if (base === "ko" || base === "hi" || base === "es" || base === "fr")
        return base;
    return "en";
}
export const translations = {
    ko,
    en,
    "zh-Hans": zhHans,
    hi,
    es,
    fr,
};
const singular = {
    "usage.days": "usage.days.one",
    "models.tokens": "models.tokens.one",
    "usage.unreported": "usage.unreported.one",
};
export function translator(locale) {
    const plural = new Intl.PluralRules(locale);
    const numbers = new Intl.NumberFormat(locale);
    return Object.assign((key, ...[n, limit]) => {
        const one = singular[key];
        const variant = one && typeof n === "number" && plural.select(n) === "one" ? one : key;
        const text = translations[locale][variant];
        return n === undefined
            ? text
            : text
                .replaceAll("{n}", () => typeof n === "number" ? numbers.format(n) : n)
                .replaceAll("{limit}", () => limit === undefined ? "" : numbers.format(limit));
    }, { locale });
}
export function diagnosticLabels(t) {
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
    const support = {
        verified: t("checks.verified"),
        experimental: t("checks.experimental"),
        unverified: t("checks.unverified"),
        unsupported: t("checks.unsupported"),
    };
    return { labels, statuses, support };
}
