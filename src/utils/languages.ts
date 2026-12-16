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
      inSeries: 'in',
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
