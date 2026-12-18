/*
  Language registry: one entry per language a post can be translated into.
  Layouts and routes read from here instead of branching on `lang === 'it'`,
  so adding a language is one entry plus a route file. A post does not need
  every language: translations are decided article by article.
*/

export type SupportedLang = 'en' | 'it' | 'es';

export interface UiStrings {
  onThisPage: string;
  viewSeries: string;
  /** Completes "Nth {inSeries} {series label}" in the post meta line. */
  inSeries: string;
  foundMistake: string;
  openDiscussion: string;
  /** Includes its trailing space: it sits between two links. */
  or: string;
  sendEmail: string;
}

export interface Language {
  code: SupportedLang;
  /** BCP 47 tag for date formatting. Also the source of og:locale. */
  locale: string;
  ui: UiStrings;
  postPath: (slug: string) => string;
}

export const DEFAULT_LANG: SupportedLang = 'en';

export const LANGUAGES: Language[] = [
  {
    code: 'en',
    locale: 'en-US',
    ui: {
      onThisPage: 'On this page',
      viewSeries: 'View series',
      inSeries: 'in the',
      foundMistake: 'Found a mistake, or disagree?',
      openDiscussion: 'Open a discussion on GitHub',
      or: 'or ',
      sendEmail: 'send me an email',
    },
    postPath: (slug) => `/posts/${slug}/`,
  },
  {
    code: 'it',
    locale: 'it-IT',
    ui: {
      onThisPage: 'In questa pagina',
      viewSeries: 'Vedi la serie',
      inSeries: 'nella',
      foundMistake: 'Hai trovato un errore, o non sei d’accordo?',
      openDiscussion: 'Apri una discussione su GitHub',
      or: 'o ',
      sendEmail: 'inviami un’email',
    },
    postPath: (slug) => `/posts/${slug}/it/`,
  },
  {
    code: 'es',
    locale: 'es-ES',
    ui: {
      onThisPage: 'En esta página',
      viewSeries: 'Ver la serie',
      inSeries: 'en',
      foundMistake: '¿Has encontrado un error o no estás de acuerdo?',
      openDiscussion: 'Abre una discusión en GitHub',
      or: 'o ',
      sendEmail: 'envíame un correo',
    },
    postPath: (slug) => `/posts/${slug}/es/`,
  },
];

export function isSupportedLang(value: unknown): value is SupportedLang {
  return LANGUAGES.some((l) => l.code === value);
}

export function getLanguage(code: SupportedLang): Language {
  const language = LANGUAGES.find((l) => l.code === code);
  if (!language) throw new Error(`Unsupported language: ${code}`);
  return language;
}

export function ordinal(n: number, lang: SupportedLang): string {
  if (lang === 'it') return `${n}°`;
  if (lang === 'es') return `${n}.º`;
  const j = n % 10;
  const k = n % 100;
  if (j === 1 && k !== 11) return `${n}st`;
  if (j === 2 && k !== 12) return `${n}nd`;
  if (j === 3 && k !== 13) return `${n}rd`;
  return `${n}th`;
}

export interface Alternate {
  lang: SupportedLang;
  href: string;
}

/** Open Graph form of a language's locale: "es-ES" becomes "es_ES". */
export function ogLocale(code: SupportedLang): string {
  return getLanguage(code).locale.replace('-', '_');
}

/**
 * Languages a post is translated into (never English), in registry order.
 * Takes plain frontmatter so it works on any collection entry's `data`.
 */
export function translationLangs(
  entries: { lang?: string; translationOf?: string }[],
  slug: string,
): SupportedLang[] {
  const found = new Set(
    entries.filter((e) => e.translationOf === slug && e.lang !== 'en').map((e) => e.lang),
  );
  return LANGUAGES.map((l) => l.code).filter((code) => code !== DEFAULT_LANG && found.has(code));
}

/** English first, then each translation. Empty when the post has none. */
export function buildPostAlternates(
  slug: string,
  translations: SupportedLang[],
  siteUrl: string,
): Alternate[] {
  const present = LANGUAGES.filter((l) => l.code === DEFAULT_LANG || translations.includes(l.code));
  if (present.length < 2) return [];
  return present.map((l) => ({ lang: l.code, href: `${siteUrl}${l.postPath(slug)}` }));
}

/** Link tags for the head: one per language, x-default is English. */
export function hreflangLinks(alternates: Alternate[] | undefined): { hreflang: string; href: string }[] {
  if (!alternates || alternates.length === 0) return [];
  const links = alternates.map((a) => ({ hreflang: a.lang as string, href: a.href }));
  const fallback = alternates.find((a) => a.lang === DEFAULT_LANG);
  if (fallback) links.push({ hreflang: 'x-default', href: fallback.href });
  return links;
}

/**
 * Title and link for one series entry as seen by a reader in `lang`: the
 * translation when that part has one, the English post otherwise.
 */
export function localizeSeriesItem(
  lang: SupportedLang,
  english: { slug: string; title: string },
  translation: { title: string } | null | undefined,
): { title: string; href: string } {
  if (lang === DEFAULT_LANG || !translation) {
    return { title: english.title, href: getLanguage(DEFAULT_LANG).postPath(english.slug) };
  }
  return { title: translation.title, href: getLanguage(lang).postPath(english.slug) };
}
