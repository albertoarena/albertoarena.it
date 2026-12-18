import { getCollection, type CollectionEntry } from 'astro:content';
import type { SupportedLang } from './languages';

export type { SupportedLang };

/** The translation of an English post into `lang`, if that post has one. */
export async function findTranslation(
  englishSlug: string,
  lang: SupportedLang,
): Promise<CollectionEntry<'posts'> | null> {
  const posts = await getCollection('posts');
  return posts.find((p) => p.data.lang === lang && p.data.translationOf === englishSlug) ?? null;
}
