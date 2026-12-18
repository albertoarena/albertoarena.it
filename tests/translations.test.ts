import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

// Data-driven over src/content/posts/<slug>/<lang>.md, so a new translation
// is covered the moment it exists: nothing to add here per language or post.
// Translations are decided article by article, so a post may have any subset.

const SITE = 'https://albertoarena.it';
const POSTS = join('src', 'content', 'posts');
const LOCALE: Record<string, string> = { en: 'en_US', it: 'it_IT', es: 'es_ES' };
const ORDER = ['en', 'it', 'es'];

interface Translation { slug: string; lang: string }

function readTranslations(): Translation[] {
  const found: Translation[] = [];
  for (const dir of readdirSync(POSTS, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const file of readdirSync(join(POSTS, dir.name))) {
      if (!file.endsWith('.md') || file === 'index.md') continue;
      const match = readFileSync(join(POSTS, dir.name, file), 'utf-8').match(/^---\n([\s\S]*?)\n---/);
      if (!match) continue;
      const fm = parseYaml(match[1]) as { lang?: string; translationOf?: string; draft?: boolean };
      if (!fm.lang || fm.lang === 'en' || fm.draft || !fm.translationOf) continue;
      found.push({ slug: fm.translationOf, lang: fm.lang });
    }
  }
  return found;
}

const translations = readTranslations();
const langsOf = (slug: string) =>
  ORDER.filter((l) => l === 'en' || translations.some((t) => t.slug === slug && t.lang === l));

function page(slug: string, lang: string): string {
  const path = lang === 'en' ? `/posts/${slug}/` : `/posts/${slug}/${lang}/`;
  return readFileSync(join('dist', path, 'index.html'), 'utf-8');
}

const hreflangs = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);

describe('translated posts', () => {
  it('finds at least the existing Italian translations', () => {
    expect(translations.some((t) => t.lang === 'it')).toBe(true);
  });

  describe.each(translations)('$slug ($lang)', ({ slug, lang }) => {
    it('builds at /posts/<slug>/<lang>/', () => {
      expect(existsSync(join('dist', 'posts', slug, lang, 'index.html'))).toBe(true);
    });

    it('renders every series link with visible text', () => {
      const html = page(slug, lang);
      const empty = [...html.matchAll(/<a\b[^>]*href="\/posts\/[^"]*"[^>]*>\s*<\/a>/g)].map((m) => m[0]);
      expect(empty).toEqual([]);
    });

    it('declares its language and locale', () => {
      const html = page(slug, lang);
      expect(html).toMatch(new RegExp(`<html lang="${lang}"`));
      expect(html).toContain(`<meta property="og:locale" content="${LOCALE[lang]}"`);
    });

    it('has a self-referencing canonical', () => {
      expect(page(slug, lang)).toContain(`<link rel="canonical" href="${SITE}/posts/${slug}/${lang}/"`);
    });

    it('lists every language of the post in hreflang, with x-default on English', () => {
      const expected = langsOf(slug).map((l) => [
        l,
        l === 'en' ? `${SITE}/posts/${slug}/` : `${SITE}/posts/${slug}/${l}/`,
      ]);
      expected.push(['x-default', `${SITE}/posts/${slug}/`]);
      expect(hreflangs(page(slug, lang))).toEqual(expected);
      expect(hreflangs(page(slug, 'en'))).toEqual(expected);
    });

    it('offers a switch to every language, marking the current one', () => {
      const html = page(slug, lang);
      for (const l of langsOf(slug)) {
        expect(html).toContain(`>${l.toUpperCase()}</a>`);
      }
      expect(html).toMatch(new RegExp(`aria-current="page"[^>]*>${lang.toUpperCase()}</a>`));
    });
  });

  it('adds no hreflang to a post without translations', () => {
    const untranslated = readdirSync(POSTS).find(
      (d) => existsSync(join(POSTS, d, 'index.md')) && !translations.some((t) => t.slug === d) && existsSync(join('dist', 'posts', d, 'index.html')),
    );
    expect(untranslated).toBeDefined();
    expect(hreflangs(readFileSync(join('dist', 'posts', untranslated!, 'index.html'), 'utf-8'))).toEqual([]);
  });
});
