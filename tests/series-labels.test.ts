import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { getSeriesMetaLabel, seriesRegistry } from '../src/data/series';

describe('getSeriesMetaLabel', () => {
  it('returns the English label for English readers', () => {
    expect(getSeriesMetaLabel('how-to-use-ai', 'en')).toBe('how to use AI series');
  });

  it('returns a Spanish label when the series has one', () => {
    expect(getSeriesMetaLabel('how-to-use-ai', 'es')).toBe('la serie Cómo usar la IA');
  });

  it('returns an Italian label for each series with Italian posts', () => {
    expect(getSeriesMetaLabel('truss', 'it')).toBe('serie Truss');
    expect(getSeriesMetaLabel('how-to-use-ai', 'it')).toBe("serie Come usare l'IA");
    expect(getSeriesMetaLabel('laravel-beyond-php', 'it')).toBe('serie Laravel oltre PHP');
    expect(getSeriesMetaLabel('ci', 'it')).toBe('serie Strumenti CI');
  });

  it('falls back to the English label when a language has none', () => {
    expect(getSeriesMetaLabel('truss', 'es')).toBe('Truss series');
    expect(getSeriesMetaLabel('event-sourcing', 'it')).toBe('event sourcing thread');
  });

  it('falls back to the slug for an unknown series', () => {
    expect(getSeriesMetaLabel('nope', 'es')).toBe('nope');
  });

  it('never leaves a translated label empty', () => {
    for (const entry of seriesRegistry) {
      for (const label of Object.values(entry.metaLabels ?? {})) {
        expect(label.trim().length).toBeGreaterThan(0);
      }
    }
  });

  // Data-driven: a translated post in a series must not show an English
  // series label next to a translated connector word.
  it('has a label for every series that has a translated post', () => {
    const POSTS = join('src', 'content', 'posts');
    const missing: string[] = [];
    for (const dir of readdirSync(POSTS, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      for (const file of readdirSync(join(POSTS, dir.name))) {
        if (!file.endsWith('.md') || file === 'index.md') continue;
        const m = readFileSync(join(POSTS, dir.name, file), 'utf-8').match(/^---\n([\s\S]*?)\n---/);
        const fm = m ? (parseYaml(m[1]) as { lang?: string; draft?: boolean; series?: { slug: string } }) : null;
        if (!fm?.series || !fm.lang || fm.lang === 'en' || fm.draft) continue;
        const entry = seriesRegistry.find((e) => e.slug === fm.series!.slug);
        const has = (entry?.metaLabels as Record<string, string> | undefined)?.[fm.lang];
        if (!has) missing.push(`${dir.name}/${file} (${fm.series.slug}, ${fm.lang})`);
      }
    }
    expect(missing).toEqual([]);
  });
});
