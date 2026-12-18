import { describe, expect, it } from 'vitest';
import { getSeriesMetaLabel, seriesRegistry } from '../src/data/series';

describe('getSeriesMetaLabel', () => {
  it('returns the English label for English readers', () => {
    expect(getSeriesMetaLabel('how-to-use-ai', 'en')).toBe('how to use AI series');
  });

  it('returns a Spanish label when the series has one', () => {
    expect(getSeriesMetaLabel('how-to-use-ai', 'es')).toBe('la serie Cómo usar la IA');
  });

  it('falls back to the English label when a language has none', () => {
    expect(getSeriesMetaLabel('truss', 'es')).toBe('Truss series');
    expect(getSeriesMetaLabel('truss', 'it')).toBe('Truss series');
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
});
