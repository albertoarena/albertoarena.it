/*
  Social card for every series page (/series/[slug]). Run manually with
  `npm run series-cards:generate` after a post joins a series, same convention
  as covers:generate and thumbs:generate: never part of the build, so a
  rendering failure cannot break a deploy. Output is committed under
  public/images/series/<slug>.png and read by src/pages/series/[slug]/index.astro.
  tests/series-card.test.ts fails when a committed card no longer matches the
  series (see the manifest written next to the images).

  One white template for every series (the blog's cover rules: white, blog
  colours, the albertoarena.it mark bottom-right, nothing within 40px of an
  edge). Truss gets its own variant: the project mark, its brand line, and the
  double rule its promo box already uses.
*/
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { parse as parseYaml } from 'yaml';
import { cardSubtitle, cardRows, cardEyebrow, splitColumns, listFontSize, columnWidthFor } from './lib/series-card.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/images/series');
const postsDir = join(root, 'src/content/posts');

const T = { ink: '#13171d', ink2: '#3b4552', muted: '#5c6773', rule: '#c7d0da', accent: '#0b5fd0', edge: '#e5e7eb' };
const font = (p) => readFileSync(join(root, 'node_modules', p));
const fonts = [
  { name: 'Serif', data: font('@fontsource/source-serif-4/files/source-serif-4-latin-700-normal.woff'), weight: 700 },
  { name: 'Sans', data: font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff'), weight: 400 },
  { name: 'Sans', data: font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff'), weight: 700 },
  { name: 'Mono', data: font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff'), weight: 400 },
  { name: 'Mono', data: font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff'), weight: 600 },
];

const el = (type, style, children) => ({ type, props: { style: { display: 'flex', ...style }, children } });
const svg = (type, props, children) => ({ type, props: { ...props, children } });

// Same paths as the mark in TrussPromo.astro, so the card and the site agree.
function trussMark(size) {
  const dot = (cx, cy) => svg('circle', { cx, cy, r: 1.4, fill: T.ink });
  return svg('svg', { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', stroke: T.ink, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }, [
    svg('path', { d: 'M16 5 L27 26 H5 Z' }),
    svg('path', { d: 'M16 5 V17' }),
    svg('path', { d: 'M5 26 L16 17' }),
    svg('path', { d: 'M27 26 L16 17' }),
    dot(16, 5), dot(5, 26), dot(27, 26), dot(16, 17),
  ]);
}

function list(rows, hidden) {
  const size = listFontSize(rows.length);
  const columns = splitColumns(rows);
  const colWidth = columnWidthFor(rows.length);
  const column = (items) => el('div', { flexDirection: 'column', width: colWidth + 4, gap: 18 }, items.map((r) =>
    el('div', { alignItems: 'flex-start' }, [
      el('div', { fontFamily: 'Mono', fontWeight: 600, fontSize: size, lineHeight: 1.2, color: T.accent, width: size + 28 }, String(r.n).padStart(2, '0')),
      el('div', { fontFamily: 'Sans', fontWeight: 400, fontSize: size, color: T.ink, width: colWidth - size - 28, lineHeight: 1.2, maxHeight: Math.round(size * 1.2 * 2), overflow: 'hidden' }, r.title),
    ])));
  const kids = [el('div', { gap: 56 }, columns.map(column))];
  if (hidden) kids.push(el('div', { fontFamily: 'Mono', fontSize: 20, color: T.muted, marginTop: 22 }, `${hidden} earlier articles on the series page`));
  return el('div', { flexDirection: 'column' }, kids);
}

function card({ slug, title, description, titles }) {
  const isTruss = slug === 'truss';
  const { rows, hidden } = cardRows(titles);
  const subtitle = isTruss ? 'Structure only, never data.' : cardSubtitle(description);
  const eyebrow = el('div', { alignItems: 'center', gap: 18 }, [
    el('div', { width: 34, height: 2, backgroundColor: T.accent }),
    el('div', { fontFamily: 'Mono', fontSize: 20, letterSpacing: 4, textTransform: 'uppercase', color: T.muted }, cardEyebrow(titles.length)),
  ]);
  const heading = el('div', { alignItems: 'center', gap: 28, marginTop: 14 }, [
    ...(isTruss ? [trussMark(84)] : []),
    el('div', { fontFamily: 'Serif', fontWeight: 700, fontSize: 84, lineHeight: 1.05, letterSpacing: -1.5, color: T.ink }, isTruss ? 'Laravel Truss' : title),
  ]);
  const rule = isTruss
    ? el('div', { width: 1060, height: 7, borderTop: `1px solid ${T.rule}`, borderBottom: `1px solid ${T.rule}`, marginTop: 26, marginBottom: 26 }, [])
    : el('div', { height: 30 }, []);
  return el('div', {
    flexDirection: 'column', position: 'relative', width: 1200, height: 630, backgroundColor: '#ffffff',
    border: `2px solid ${T.edge}`, padding: '44px 70px 44px 70px',
  }, [
    eyebrow,
    heading,
    el('div', { fontFamily: 'Sans', fontSize: 28, color: T.ink2, marginTop: 14 }, subtitle),
    rule,
    list(rows, hidden),
    el('div', { position: 'absolute', right: 70, bottom: 44, fontFamily: 'Mono', fontSize: 18, color: T.muted }, 'albertoarena.it'),
  ]);
}

/** Published English posts of each series, in series order: the same set the series page lists. */
export function readSeries() {
  const bySeries = new Map();
  for (const entry of readdirSync(postsDir, { withFileTypes: true })) {
    const md = join(postsDir, entry.name, 'index.md');
    if (!entry.isDirectory() || !existsSync(md)) continue;
    const m = readFileSync(md, 'utf-8').match(/^---\n([\s\S]*?)\n---\n/);
    const fm = m && parseYaml(m[1]);
    if (!fm?.series || fm.draft || (fm.lang ?? 'en') !== 'en') continue;
    const list = bySeries.get(fm.series.slug) ?? [];
    list.push({ order: fm.series.order ?? 0, title: fm.title });
    bySeries.set(fm.series.slug, list);
  }
  return new Map([...bySeries].map(([slug, l]) => [slug, l.sort((a, b) => a.order - b.order).map((p) => p.title)]));
}

/** Registry entries live in TypeScript, so read them as text rather than importing. */
export function readRegistry() {
  const src = readFileSync(join(root, 'src/data/series.ts'), 'utf-8');
  const entries = [...src.matchAll(/slug: '([^']+)',\s+title: '([^']+)',[\s\S]*?description: (["'])((?:(?!\3).)*)\3/g)];
  return entries.map((m) => ({ slug: m[1], title: m[2], description: m[4] }));
}

/** Render one card to PNG bytes with the installed satori. The tests call this too. */
export async function renderCardPng(entry, titles) {
  const out = await satori(card({ ...entry, titles }), { width: 1200, height: 630, fonts });
  return new Resvg(out).render().asPng();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(outDir, { recursive: true });
  const series = readSeries();
  const manifest = {};
  for (const entry of readRegistry()) {
    const titles = series.get(entry.slug);
    if (!titles?.length) continue;
    const png = join(tmpdir(), `series-${entry.slug}.png`);
    writeFileSync(png, await renderCardPng(entry, titles));
    execFileSync('magick', [png, '-quality', '88', join(outDir, `${entry.slug}.jpg`)]);
    manifest[entry.slug] = titles;
    console.log('wrote', `${entry.slug}.jpg`, `(${titles.length} posts)`);
  }
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}
