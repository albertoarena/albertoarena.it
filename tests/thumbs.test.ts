import { describe, expect, it } from 'vitest';
import { coverSrcFor, thumbPathFor, resolveThumb } from '../src/utils/thumbs';

describe('thumbPathFor', () => {
  it('puts the thumb next to a local cover', () => {
    expect(thumbPathFor('/images/posts/my-post/cover.jpg')).toBe('/images/posts/my-post/thumb.webp');
  });

  it('works for covers kept in a nested folder', () => {
    expect(thumbPathFor('/images/posts/a/b/cover.png')).toBe('/images/posts/a/b/thumb.webp');
  });

  it('has no thumb for a remote cover', () => {
    expect(thumbPathFor('https://example.com/cover.jpg')).toBeNull();
  });
});

describe('coverSrcFor', () => {
  it('prefers cover over socialImage and prefixes a relative cover', () => {
    expect(coverSrcFor({ data: { cover: 'x/cover.jpg', socialImage: '/images/posts/y/cover.jpg' } })).toBe('/images/posts/x/cover.jpg');
  });

  it('keeps a remote cover as it is', () => {
    expect(coverSrcFor({ data: { cover: 'https://example.com/c.jpg' } })).toBe('https://example.com/c.jpg');
  });

  it('falls back to socialImage', () => {
    expect(coverSrcFor({ data: { socialImage: '/images/posts/y/cover.jpg' } })).toBe('/images/posts/y/cover.jpg');
  });

  it('is undefined when the post has no image', () => {
    expect(coverSrcFor({ data: {} })).toBeUndefined();
  });
});

describe('resolveThumb', () => {
  const post = { data: { socialImage: '/images/posts/y/cover.jpg' } };

  it('returns the thumb when the file exists', () => {
    expect(resolveThumb(post, () => true)).toBe('/images/posts/y/thumb.webp');
  });

  it('falls back to the full cover when no thumb was generated', () => {
    expect(resolveThumb(post, () => false)).toBe('/images/posts/y/cover.jpg');
  });

  it('is undefined when the post has no image', () => {
    expect(resolveThumb({ data: {} }, () => true)).toBeUndefined();
  });
});
