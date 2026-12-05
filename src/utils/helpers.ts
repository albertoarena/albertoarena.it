import readingTime from 'reading-time';
import type { CollectionEntry } from 'astro:content';

export function getReadingTime(content: string): string {
  const result = readingTime(content);
  return result.text;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

export function getUniqueCategories(posts: any[]): string[] {
  const categories = posts
    .map((post) => post.data.category)
    .filter((category): category is string => !!category);
  return [...new Set(categories)].sort();
}

export function getUniqueTags(posts: any[]): string[] {
  const tags = posts.flatMap((post) => post.data.tags || []);
  return [...new Set(tags)].sort();
}

export function getCategorySlug(category: string): string {
  return slugify(category);
}

export function getTagSlug(tag: string): string {
  return slugify(tag);
}

// Content Layer entry.id format: 'my-post/index.md' or 'my-post.md'
// Frontmatter slug field takes priority when set.
export function getPostSlug(post: CollectionEntry<'posts'>): string {
  if (post.data.slug) return post.data.slug.replace(/^\/posts\//, '');
  return post.id.replace(/\/index\.(md|mdx)$/, '').replace(/\.(md|mdx)$/, '');
}

export function getPageSlug(page: CollectionEntry<'pages'>): string {
  return page.id.replace(/\/index\.(md|mdx)$/, '').replace(/\.(md|mdx)$/, '');
}

export interface TagCount {
  name: string;
  slug: string;
  count: number;
}

/*
  Tags used by at least `minPosts` posts, most used first, for the topic chips
  on /writing. Same slug rule as pages/tag/[tag].astro, so a chip always points
  at a page that exists. A tag on one or two posts is a label, not a topic to
  browse by, and would turn the row into a wall of chips.
*/
export function getTopTags(posts: { data: { tags?: string[] } }[], minPosts = 3): TagCount[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= minPosts)
    .map(([name, count]) => ({ name, slug: name.toLowerCase().replace(/\s+/g, '-'), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
