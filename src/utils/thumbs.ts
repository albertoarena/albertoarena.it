/*
  List thumbnails. `npm run thumbs:generate` (scripts/generate-thumbs.mjs)
  writes a small thumb.webp next to every local post cover, so a list of 20
  rows does not load 20 full covers at 100 to 270 KB each. The path rule here
  and the one in that script must agree; the script is plain Node with no TS
  loader, so the rule is stated twice, as with the stats script's package list.
  A post whose thumb has not been generated yet falls back to its full cover.
*/
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface CoverFields {
  data: { cover?: string; socialImage?: string };
}

export function coverSrcFor(post: CoverFields): string | undefined {
  const { cover, socialImage } = post.data;
  if (!cover) return socialImage;
  return cover.startsWith('http') ? cover : `/images/posts/${cover}`;
}

export function thumbPathFor(coverSrc: string): string | null {
  if (coverSrc.startsWith('http')) return null;
  const dir = coverSrc.slice(0, coverSrc.lastIndexOf('/'));
  return `${dir}/thumb.webp`;
}

const publicFileExists = (path: string) => existsSync(join(process.cwd(), 'public', path));

export function resolveThumb(post: CoverFields, exists: (path: string) => boolean = publicFileExists): string | undefined {
  const src = coverSrcFor(post);
  if (!src) return undefined;
  const thumb = thumbPathFor(src);
  return thumb && exists(thumb) ? thumb : src;
}
