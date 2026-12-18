import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  DEFAULT_LANG,
  getLanguage,
  ordinal,
  isSupportedLang,
  localizeSeriesItem,
} from '../src/utils/languages';

describe('language registry', () => {
  it('lists English, Italian and Spanish, English first', () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual(['en', 'it', 'es']);
    expect(DEFAULT_LANG).toBe('en');
  });

  it('gives each language a BCP 47 locale for dates and og:locale', () => {
    expect(getLanguage('en').locale).toBe('en-US');
    expect(getLanguage('it').locale).toBe('it-IT');
    expect(getLanguage('es').locale).toBe('es-ES');
  });

  it('has the same UI string keys for every language', () => {
    const keys = Object.keys(getLanguage('en').ui).sort();
    for (const { code } of LANGUAGES) {
      expect(Object.keys(getLanguage(code).ui).sort()).toEqual(keys);
    }
  });

  it('keeps no UI string empty', () => {
    for (const { code, ui } of LANGUAGES.map((l) => ({ code: l.code, ui: l.ui }))) {
      for (const [key, value] of Object.entries(ui)) {
        expect(value, `${code}.${key}`).not.toBe('');
      }
    }
  });

  it('keeps the existing English and Italian strings unchanged', () => {
    const en = getLanguage('en').ui;
    const it_ = getLanguage('it').ui;
    expect(en.onThisPage).toBe('On this page');
    expect(it_.onThisPage).toBe('In questa pagina');
    expect(en.viewSeries).toBe('View series');
    expect(it_.viewSeries).toBe('Vedi la serie');
    expect(en.foundMistake).toBe('Found a mistake, or disagree?');
    expect(it_.foundMistake).toBe('Hai trovato un errore, o non sei d’accordo?');
    expect(en.openDiscussion).toBe('Open a discussion on GitHub');
    expect(it_.openDiscussion).toBe('Apri una discussione su GitHub');
    expect(en.or).toBe('or ');
    expect(it_.or).toBe('o ');
    expect(en.sendEmail).toBe('send me an email');
    expect(it_.sendEmail).toBe('inviami un’email');
    expect(en.inSeries).toBe('in the');
    expect(it_.inSeries).toBe('nella');
  });

  it('has Spanish strings that are not copies of the English ones', () => {
    const en = getLanguage('en').ui;
    const es = getLanguage('es').ui;
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(es[key], key).not.toBe(en[key]);
    }
  });

  it('builds ordinals per language', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map((n) => ordinal(n, 'en'))).toEqual([
      '1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd',
    ]);
    expect(ordinal(4, 'it')).toBe('4°');
    expect(ordinal(4, 'es')).toBe('4.º');
  });

  it('builds the post path per language, English without a suffix', () => {
    expect(getLanguage('en').postPath('my-post')).toBe('/posts/my-post/');
    expect(getLanguage('it').postPath('my-post')).toBe('/posts/my-post/it/');
    expect(getLanguage('es').postPath('my-post')).toBe('/posts/my-post/es/');
  });

  it('recognises supported language codes', () => {
    expect(isSupportedLang('es')).toBe(true);
    expect(isSupportedLang('fr')).toBe(false);
    expect(isSupportedLang(undefined)).toBe(false);
  });
});

describe('localizeSeriesItem', () => {
  const en = { slug: 'part-1', title: 'English title' };

  it('uses the translation in the reader language when one exists', () => {
    expect(localizeSeriesItem('es', en, { title: 'Titulo' })).toEqual({
      title: 'Titulo',
      href: '/posts/part-1/es/',
    });
    expect(localizeSeriesItem('it', en, { title: 'Titolo' }).href).toBe('/posts/part-1/it/');
  });

  it('falls back to the English post when that part has no translation', () => {
    expect(localizeSeriesItem('es', en, null)).toEqual({
      title: 'English title',
      href: '/posts/part-1/',
    });
  });

  it('keeps English readers on English', () => {
    expect(localizeSeriesItem('en', en, { title: 'ignored' })).toEqual({
      title: 'English title',
      href: '/posts/part-1/',
    });
  });
});
