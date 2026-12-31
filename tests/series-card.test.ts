import { describe, expect, it } from 'vitest';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
// @ts-expect-error plain .mjs helper shared with the generator script
import { cardSubtitle, cardRowTitle, cardRows, cardEyebrow, splitColumns, MAX_LISTED, LATEST_LISTED } from '../scripts/lib/series-card.mjs';
// @ts-expect-error plain .mjs script, imported only for its reader
import { readSeries, readRegistry, renderCardPng } from '../scripts/generate-series-cards.mjs';

const CARDS_DIR = join('public', 'images', 'series');
const BUDGET_BYTES = 300_000;

describe('series card wording', () => {
  it('cuts the subtitle at the first colon and drops the final period', () => {
    expect(cardSubtitle('Practitioner discipline for working with AI: review, trust, safety, and context.')).toBe('Practitioner discipline for working with AI');
    expect(cardSubtitle("Building a live, zoomable ER diagram.")).toBe('Building a live, zoomable ER diagram');
  });

  it('always cuts a row title at a colon break, never at a colon inside a word', () => {
    expect(cardRowTitle('Agent Teams: Why I Do Not Let My Reviewer See My Reasoning')).toBe('Agent Teams');
    expect(cardRowTitle("There's no artisan schema:show, so I built one")).toBe("There's no artisan schema:show, so I built one");
  });

  it('allows one line per title on a dense card', () => {
    expect(cardRowTitle('We became editors-in-chief, and nobody trained us', 24, 476, 1)).toBe('We became editors-in-chief');
  });

  it('cuts at a comma or period only when the title would not fit two lines', () => {
    expect(cardRowTitle('I built a Laravel event-sourcing generator, then the AI version')).toBe('I built a Laravel event-sourcing generator, then the AI version');
    const long = 'A very long title that goes on and on about many different things, and then some more words follow it here';
    expect(cardRowTitle(long)).toBe('A very long title that goes on and on about many different things');
  });

  it('keeps the full title when two short labels would be identical', () => {
    const { rows } = cardRows(['Same: A', 'Other thing', 'Same: B']);
    expect(rows.map((r: { title: string }) => r.title)).toEqual(['Same: A', 'Other thing', 'Same: B']);
  });

  it('retries the colon break alone before falling back to the full title', () => {
    const { rows } = cardRows(['Is RAM, Not Disk: A', 'Is RAM, Skills Are Not Disk: B']);
    expect(rows.map((r: { title: string }) => r.title)).toEqual(['Is RAM, Not Disk', 'Is RAM, Skills Are Not Disk']);
  });

  it('says "1 article" for a single post', () => {
    expect(cardEyebrow(1)).toBe('Series · 1 article');
    expect(cardEyebrow(10)).toBe('Series · 10 articles');
  });

  it('runs a series of three or fewer down one column', () => {
    const rows = [1, 2, 3].map((n) => ({ n, title: String(n) }));
    expect(splitColumns(rows)).toHaveLength(1);
  });

  it('fills two columns row by row', () => {
    const rows = [1, 2, 3, 4, 5].map((n) => ({ n, title: String(n) }));
    const [a, b] = splitColumns(rows);
    expect([a.map((r: { n: number }) => r.n), b.map((r: { n: number }) => r.n)]).toEqual([[1, 3, 5], [2, 4]]);
  });
});

describe('series card list fitting', () => {
  const titles = (n: number) => Array.from({ length: n }, (_, i) => `Post ${i + 1}`);

  it(`lists every post up to ${MAX_LISTED}`, () => {
    const { rows, hidden } = cardRows(titles(MAX_LISTED));
    expect(rows).toHaveLength(MAX_LISTED);
    expect(hidden).toBe(0);
  });

  it(`shows the newest ${LATEST_LISTED}, with their real numbers, past ${MAX_LISTED}`, () => {
    const { rows, hidden } = cardRows(titles(14));
    expect(rows.map((r: { n: number }) => r.n)).toEqual([9, 10, 11, 12, 13, 14]);
    expect(hidden).toBe(8);
  });
});

describe('committed series cards', () => {
  const series: Map<string, string[]> = readSeries();
  const manifest = JSON.parse(readFileSync(join(CARDS_DIR, 'manifest.json'), 'utf-8'));

  it('has a card for every series that has posts', () => {
    for (const slug of series.keys()) {
      expect(existsSync(join(CARDS_DIR, `${slug}.jpg`)), `${slug}.jpg`).toBe(true);
    }
  });

  it('is up to date: run `npm run series-cards:generate` when a post joins a series', () => {
    expect(manifest).toEqual(Object.fromEntries(series));
  });

  it('is exactly 1200x630 and under the byte budget', async () => {
    for (const slug of series.keys()) {
      const file = join(CARDS_DIR, `${slug}.jpg`);
      const { width, height } = await sharp(file).metadata();
      expect({ slug, width, height }).toEqual({ slug, width: 1200, height: 630 });
      expect(statSync(file).size).toBeLessThan(BUDGET_BYTES);
    }
  });

  // satori 0.67 silently dropped this absolutely positioned mark from every
  // card, and nothing else failed. The mark sits bottom right, so its box
  // must hold dark pixels on the white card.
  it('shows the albertoarena.it mark bottom right', async () => {
    for (const slug of series.keys()) {
      const { data } = await sharp(join(CARDS_DIR, `${slug}.jpg`))
        .extract({ left: 1000, top: 556, width: 140, height: 40 })
        .greyscale()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const darkest = Math.min(...data);
      expect({ slug, markPresent: darkest < 200 }).toEqual({ slug, markPresent: true });
    }
  });
});

// The committed cards only change when someone regenerates them, so a satori
// update on a Dependabot PR never reaches the test above. This one renders the
// cards with the installed satori, so that update fails CI on its own PR.
describe('freshly rendered series cards', () => {
  it('show the albertoarena.it mark bottom right', async () => {
    const series = readSeries();
    const entries = readRegistry().filter((e: { slug: string }) => series.get(e.slug)?.length);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      const png = await renderCardPng(entry, series.get(entry.slug));
      const { data } = await sharp(png)
        .extract({ left: 1000, top: 556, width: 140, height: 40 })
        .greyscale()
        .raw()
        .toBuffer({ resolveWithObject: true });
      expect({ slug: entry.slug, markPresent: Math.min(...data) < 200 }).toEqual({ slug: entry.slug, markPresent: true });
    }
  }, 60_000);
});
