export const language = { en: "en-US", pt: "pt-BR" } as const;
export type Locale = keyof typeof language;
export const locales = Object.keys(language) as Locale[];
export type Bilingual<T = string> = Record<Locale, T>;
export const languageNames: Bilingual = { en: "English", pt: "Português" };
const defaultLocale: Locale = "en";

// Only non-default editions use a URL prefix.
export function isLocalePrefix(value: string): value is Locale {
  return value !== defaultLocale && Object.hasOwn(language, value);
}
export function localeOf(pathname: string): Locale {
  const segment = pathname.split("/", 2)[1] ?? "";
  return isLocalePrefix(segment) ? segment : defaultLocale;
}
export function basePath(path: string) {
  const locale = localeOf(path);
  const bare = locale === defaultLocale ? path : path.slice(locale.length + 1);
  return bare.replace(/\/$/, "") || "/";
}
export function localize(path: string, locale: Locale) {
  if (!path.startsWith("/") || locale === defaultLocale) return path;
  return `/${locale}${path === "/" ? "" : path}`;
}
export function formatNumber(n: number, locale: Locale, decimals = 2) {
  return new Intl.NumberFormat(language[locale], {
    maximumFractionDigits: decimals,
  }).format(n);
}
export const term = (en: string, pt: string): Bilingual => ({ en, pt });
