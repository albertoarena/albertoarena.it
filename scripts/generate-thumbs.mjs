/*
  Writes thumb.webp (480x252, the cover's 1.91:1 ratio, quality 72) next to
  each post's local cover, for the list pages (/writing, /series, /projects,
  tag and category pages). Run manually with `npm run thumbs:generate`, same
  convention as covers:generate and projects:fetch-stats: it writes committed
  files, so a failure here can never break a deploy. Existing thumbs are
  skipped unless the cover is newer; pass --force to rebuild everything.

  The path rule (thumb.webp in the cover's directory) is repeated in
  src/utils/thumbs.ts; keep the two in step.
*/
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'src/content/posts');
const publicDir = join(root, 'public');
const force = process.argv.includes('--force');

function coverOf(frontmatter) {
  const { cover, socialImage } = frontmatter;
  if (!cover) return socialImage;
  return cover.startsWith('http') ? null : `/images/posts/${cover}`;
}

const covers = new Set();
for (const entry of readdirSync(postsDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const file = join(postsDir, entry.name, 'index.md');
  if (!existsSync(file)) continue;
  const match = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  if (!match) continue;
  const src = coverOf(parseYaml(match[1]) ?? {});
  if (src && !src.startsWith('http')) covers.add(src);
}

let made = 0;
let skipped = 0;
for (const src of [...covers].sort()) {
  const input = join(publicDir, src);
  if (!existsSync(input)) {
    console.error(`missing cover: ${src}`);
    continue;
  }
  const output = join(dirname(input), 'thumb.webp');
  if (!force && existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs) {
    skipped++;
    continue;
  }
  execFileSync('magick', [input, '-resize', '480x252^', '-gravity', 'center', '-extent', '480x252', '-strip', '-quality', '72', output]);
  made++;
}
console.log(`thumbs: ${made} written, ${skipped} up to date`);
