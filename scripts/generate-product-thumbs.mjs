/*
  Home-page tiles for the product boxes (Cogway, Sudo Play, Sudo Hire). Run
  manually with `npm run thumbs:products`, same convention as covers:generate:
  never part of the build, so a rendering failure cannot break a deploy.

  The products' own social images are 1200x630 and mostly small text, which is
  unreadable at the 9 to 11 rem a home-page box can spare. These tiles keep
  each product's own palette (sampled from its og image) and show only the
  name and the domain, large enough to read at that size. Nothing is invented:
  no logos, no icons, just the words the product already uses.
*/
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/images/projects');
const font = (name) => readFileSync(join(root, `node_modules/@fontsource/${name}.woff`));
const fonts = [
  { name: 'Plex Sans', data: font('ibm-plex-sans/files/ibm-plex-sans-latin-700-normal'), weight: 700 },
  { name: 'Plex Mono', data: font('ibm-plex-mono/files/ibm-plex-mono-latin-400-normal'), weight: 400 },
  { name: 'Plex Mono', data: font('ibm-plex-mono/files/ibm-plex-mono-latin-600-normal'), weight: 600 },
];

const text = (children, style) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

const TILES = [
  {
    file: 'tile-cogway',
    bg: '#12161C',
    domain: 'cogway.dev',
    domainColor: '#8b95a3',
    word: () => text('Cogway', { fontFamily: 'Plex Sans', fontWeight: 700, fontSize: 112, color: '#f2f4f7', letterSpacing: -2 }),
  },
  {
    file: 'tile-sudo-play',
    bg: '#09090B',
    domain: 'sudoplay.dev',
    domainColor: '#7c8a86',
    word: () => text([
      text('$', { color: '#00D392', marginRight: 22 }),
      text('sudo play', { color: '#f2f4f7' }),
    ], { fontFamily: 'Plex Mono', fontWeight: 600, fontSize: 76 }),
  },
  {
    file: 'tile-sudo-hire',
    bg: '#F7F5F2',
    domain: 'sudohire.dev',
    domainColor: '#8a7b7f',
    word: () => text([
      text('$', { color: '#5E1B2B', marginRight: 22 }),
      text('sudo hire', { color: '#1d1517' }),
    ], { fontFamily: 'Plex Mono', fontWeight: 600, fontSize: 76 }),
  },
];

mkdirSync(outDir, { recursive: true });
for (const t of TILES) {
  const tree = text([
    t.word(),
    text(t.domain, { fontFamily: 'Plex Mono', fontWeight: 400, fontSize: 34, color: t.domainColor, marginTop: 18 }),
  ], { flexDirection: 'column', justifyContent: 'center', width: 640, height: 336, backgroundColor: t.bg, padding: '0 48px' });
  const svg = await satori(tree, { width: 640, height: 336, fonts });
  const png = join(tmpdir(), `${t.file}.png`);
  writeFileSync(png, new Resvg(svg).render().asPng());
  execFileSync('magick', [png, '-quality', '80', join(outDir, `${t.file}.webp`)]);
  console.log('wrote', `${t.file}.webp`);
}
