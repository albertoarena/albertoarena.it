import { describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { JSDOM } from 'jsdom';
import Rail from '../../src/components/Rail.astro';
import PostLangSwitch from '../../src/components/PostLangSwitch.astro';

const SITE = 'https://albertoarena.it';
const alternates = (langs: string[]) =>
  langs.map((lang) => ({
    lang,
    href: lang === 'en' ? `${SITE}/posts/a/` : `${SITE}/posts/a/${lang}/`,
  }));

async function render(Component: any, props: Record<string, unknown>, request?: Request) {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Component, { props, request });
  return new JSDOM(html).window.document;
}

const labels = (doc: Document, selector: string) =>
  [...doc.querySelectorAll(selector)].map((a) => a.textContent?.trim());

describe('PostLangSwitch', () => {
  it('lists every language the post has, in order', async () => {
    const doc = await render(PostLangSwitch, { lang: 'en', alternates: alternates(['en', 'it', 'es']) });
    expect(labels(doc, 'a')).toEqual(['EN', 'IT', 'ES']);
    // Same-origin paths, so a dev or preview server doesn't send readers to production.
    expect([...doc.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      '/posts/a/',
      '/posts/a/it/',
      '/posts/a/es/',
    ]);
  });

  it('shows only the languages that exist', async () => {
    const doc = await render(PostLangSwitch, { lang: 'es', alternates: alternates(['en', 'es']) });
    expect(labels(doc, 'a')).toEqual(['EN', 'ES']);
  });

  it('marks the current language with aria-current', async () => {
    const doc = await render(PostLangSwitch, { lang: 'es', alternates: alternates(['en', 'it', 'es']) });
    const current = [...doc.querySelectorAll('a[aria-current="page"]')].map((a) => a.textContent?.trim());
    expect(current).toEqual(['ES']);
  });
});

describe('Rail language switch', () => {
  it('lists every language and marks the one matching the current path', async () => {
    const doc = await render(
      Rail,
      { alternates: alternates(['en', 'it', 'es']) },
      new Request(`${SITE}/posts/a/es/`),
    );
    const links = [...doc.querySelectorAll('a')].filter((a) =>
      ['EN', 'IT', 'ES'].includes(a.textContent?.trim() ?? ''),
    );
    expect(links.map((a) => a.textContent?.trim())).toEqual(['EN', 'IT', 'ES']);
    expect(links.filter((a) => a.getAttribute('aria-current') === 'page').map((a) => a.textContent?.trim())).toEqual(['ES']);
  });

  it('shows no switch without alternates', async () => {
    const doc = await render(Rail, {});
    const codes = [...doc.querySelectorAll('a')].map((a) => a.textContent?.trim());
    expect(codes).not.toContain('IT');
    expect(codes).not.toContain('ES');
  });
});
