import { describe, expect, it } from 'vitest';
import { getTopTags } from '../src/utils/helpers';

const post = (...tags: string[]) => ({ data: { tags } });

describe('getTopTags', () => {
  it('counts tags and sorts by count, then name', () => {
    const posts = [post('PHP', 'AI'), post('PHP', 'AI'), post('PHP'), post('AI'), post('Laravel'), post('Laravel'), post('Laravel')];
    expect(getTopTags(posts).map((t) => [t.name, t.count])).toEqual([
      ['AI', 3],
      ['Laravel', 3],
      ['PHP', 3],
    ]);
  });

  it('drops tags used by fewer posts than the minimum', () => {
    const posts = [post('Rare'), post('Rare'), post('Common'), post('Common'), post('Common')];
    expect(getTopTags(posts).map((t) => t.name)).toEqual(['Common']);
    expect(getTopTags(posts, 2).map((t) => t.name)).toEqual(['Common', 'Rare']);
  });

  it('builds the same slug as the tag pages', () => {
    const posts = [post('Claude Code'), post('Claude Code'), post('Claude Code')];
    expect(getTopTags(posts)[0].slug).toBe('claude-code');
  });

  it('copes with posts that have no tags', () => {
    expect(getTopTags([{ data: {} }, post('A')])).toEqual([]);
  });
});
