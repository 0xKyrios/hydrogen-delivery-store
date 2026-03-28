import {describe, it, expect} from 'vitest';
import {createPageMeta} from './meta';

describe('createPageMeta', () => {
  it('creates meta descriptor with title and description', () => {
    const meta = createPageMeta('Test Title', 'Test Description');

    expect(meta).toEqual([
      {title: 'Test Title | Store'},
      {name: 'description', content: 'Test Description'},
    ]);
  });

  it('handles empty strings', () => {
    const meta = createPageMeta('', '');

    expect(meta).toEqual([{title: 'Store'}]);
  });

  it('handles special characters in title and description', () => {
    const meta = createPageMeta(
      'Title with "quotes" & symbols',
      'Description with <html> & special chars',
    );

    expect(meta).toEqual([
      {title: 'Title with "quotes" & symbols | Store'},
      {name: 'description', content: 'Description with <html> & special chars'},
    ]);
  });

  it('adds canonical, open graph, and twitter tags', () => {
    const meta = createPageMeta('Title', 'Description', {
      canonicalUrl: 'https://example.com/page',
      openGraph: {
        title: 'OG Title',
        description: 'OG Description',
        image: 'https://example.com/og.png',
        url: 'https://example.com/page',
        type: 'website',
      },
      twitter: {
        title: 'Twitter Title',
        description: 'Twitter Description',
        image: 'https://example.com/twitter.png',
      },
    });

    expect(meta).toEqual([
      {title: 'Title | Store'},
      {name: 'description', content: 'Description'},
      {tagName: 'link', rel: 'canonical', href: 'https://example.com/page'},
      {property: 'og:title', content: 'OG Title'},
      {property: 'og:description', content: 'OG Description'},
      {property: 'og:image', content: 'https://example.com/og.png'},
      {property: 'og:type', content: 'website'},
      {property: 'og:url', content: 'https://example.com/page'},
      {name: 'twitter:card', content: 'summary_large_image'},
      {name: 'twitter:title', content: 'Twitter Title'},
      {name: 'twitter:description', content: 'Twitter Description'},
      {name: 'twitter:image', content: 'https://example.com/twitter.png'},
    ]);
  });
});
