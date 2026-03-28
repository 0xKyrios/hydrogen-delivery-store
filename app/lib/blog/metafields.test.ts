import {describe, expect, it} from 'vitest';
import {parseArticleMetafields} from './metafields';

describe('parseArticleMetafields', () => {
  it('returns null values for null article', () => {
    const result = parseArticleMetafields(null);
    expect(result).toEqual({
      subtitle: null,
      heroImageCaption: null,
      authorBio: null,
      readingTimeMinutes: null,
    });
  });

  it('returns null values for undefined article', () => {
    const result = parseArticleMetafields(undefined);
    expect(result).toEqual({
      subtitle: null,
      heroImageCaption: null,
      authorBio: null,
      readingTimeMinutes: null,
    });
  });

  it('returns null values for article without metafields', () => {
    const result = parseArticleMetafields({});
    expect(result).toEqual({
      subtitle: null,
      heroImageCaption: null,
      authorBio: null,
      readingTimeMinutes: null,
    });
  });

  it('returns null values for empty metafields array', () => {
    const result = parseArticleMetafields({metafields: []});
    expect(result).toEqual({
      subtitle: null,
      heroImageCaption: null,
      authorBio: null,
      readingTimeMinutes: null,
    });
  });

  it('extracts custom.subtitle metafield', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'custom', key: 'subtitle', value: 'Test Subtitle'},
      ],
    });
    expect(result.subtitle).toBe('Test Subtitle');
  });

  it('extracts custom.hero_image_caption metafield', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'custom', key: 'hero_image_caption', value: 'Photo credit'},
      ],
    });
    expect(result.heroImageCaption).toBe('Photo credit');
  });

  it('extracts article.author_bio metafield', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'article', key: 'author_bio', value: 'John is a writer.'},
      ],
    });
    expect(result.authorBio).toBe('John is a writer.');
  });

  it('extracts and parses article.reading_time_minutes metafield', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'article', key: 'reading_time_minutes', value: '5'},
      ],
    });
    expect(result.readingTimeMinutes).toBe(5);
  });

  it('returns null for invalid reading time (non-numeric)', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'article', key: 'reading_time_minutes', value: 'invalid'},
      ],
    });
    expect(result.readingTimeMinutes).toBeNull();
  });

  it('returns null for invalid reading time (zero or negative)', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'article', key: 'reading_time_minutes', value: '0'},
      ],
    });
    expect(result.readingTimeMinutes).toBeNull();

    const result2 = parseArticleMetafields({
      metafields: [
        {namespace: 'article', key: 'reading_time_minutes', value: '-5'},
      ],
    });
    expect(result2.readingTimeMinutes).toBeNull();
  });

  it('extracts multiple metafields simultaneously', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'custom', key: 'subtitle', value: 'A Great Subtitle'},
        {namespace: 'custom', key: 'hero_image_caption', value: 'Hero image'},
        {namespace: 'article', key: 'author_bio', value: 'Author bio text'},
        {namespace: 'article', key: 'reading_time_minutes', value: '8'},
      ],
    });

    expect(result).toEqual({
      subtitle: 'A Great Subtitle',
      heroImageCaption: 'Hero image',
      authorBio: 'Author bio text',
      readingTimeMinutes: 8,
    });
  });

  it('handles null values in metafields array', () => {
    const result = parseArticleMetafields({
      metafields: [
        null,
        {namespace: 'custom', key: 'subtitle', value: 'Valid'},
        null,
      ],
    });
    expect(result.subtitle).toBe('Valid');
  });

  it('ignores metafields with wrong namespace', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'wrong', key: 'subtitle', value: 'Should not appear'},
      ],
    });
    expect(result.subtitle).toBeNull();
  });

  it('ignores metafields with wrong key', () => {
    const result = parseArticleMetafields({
      metafields: [
        {namespace: 'custom', key: 'wrong_key', value: 'Should not appear'},
      ],
    });
    expect(result.subtitle).toBeNull();
  });
});
