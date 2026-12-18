import { describe, expect, it } from 'vitest';
import {
  buildPostAlternates,
  hreflangLinks,
  ogLocale,
  translationLangs,
} from '../src/utils/languages';

const SITE = 'https://albertoarena.it';

describe('translationLangs', () => {
  const posts = [
    { lang: 'en' },
    { lang: 'it', translationOf: 'a' },
    { lang: 'es', translationOf: 'a' },
    { lang: 'it', translationOf: 'b' },
    { translationOf: undefined },
  ];

  it('lists the translations of a post in registry order', () => {
    expect(translationLangs(posts, 'a')).toEqual(['it', 'es']);
    expect(translationLangs(posts, 'b')).toEqual(['it']);
  });

  it('returns nothing for a post with no translations', () => {
    expect(translationLangs(posts, 'c')).toEqual([]);
  });

  it('ignores English entries and unknown languages', () => {
    expect(
      translationLangs([{ lang: 'en', translationOf: 'a' }, { lang: 'fr', translationOf: 'a' }], 'a'),
    ).toEqual([]);
  });
});

describe('buildPostAlternates', () => {
  it('has no alternates when the post is not translated', () => {
    expect(buildPostAlternates('a', [], SITE)).toEqual([]);
  });

  it('puts English first, then translations in registry order', () => {
    expect(buildPostAlternates('a', ['es', 'it'], SITE)).toEqual([
      { lang: 'en', href: 'https://albertoarena.it/posts/a/' },
      { lang: 'it', href: 'https://albertoarena.it/posts/a/it/' },
      { lang: 'es', href: 'https://albertoarena.it/posts/a/es/' },
    ]);
  });

  it('works for a post translated into one language only', () => {
    expect(buildPostAlternates('a', ['es'], SITE).map((a) => a.lang)).toEqual(['en', 'es']);
  });
});

describe('hreflangLinks', () => {
  it('emits one link per language plus x-default pointing at English', () => {
    const links = hreflangLinks(buildPostAlternates('a', ['it', 'es'], SITE));
    expect(links).toEqual([
      { hreflang: 'en', href: 'https://albertoarena.it/posts/a/' },
      { hreflang: 'it', href: 'https://albertoarena.it/posts/a/it/' },
      { hreflang: 'es', href: 'https://albertoarena.it/posts/a/es/' },
      { hreflang: 'x-default', href: 'https://albertoarena.it/posts/a/' },
    ]);
  });

  it('emits nothing without alternates', () => {
    expect(hreflangLinks([])).toEqual([]);
    expect(hreflangLinks(undefined)).toEqual([]);
  });
});

describe('ogLocale', () => {
  it('turns the BCP 47 locale into the Open Graph form', () => {
    expect(ogLocale('en')).toBe('en_US');
    expect(ogLocale('it')).toBe('it_IT');
    expect(ogLocale('es')).toBe('es_ES');
  });
});
