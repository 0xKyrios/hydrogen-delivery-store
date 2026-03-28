import {CANONICAL_DOMAIN, SITE_TITLE} from '~/lib/constants';
import type {MetaDescriptor} from 'react-router';

export type OpenGraphMeta = {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
};

export type TwitterMeta = {
  card?: 'summary' | 'summary_large_image';
  title?: string;
  description?: string;
  image?: string;
};

export type PageMetaOptions = {
  canonicalUrl?: string;
  openGraph?: OpenGraphMeta;
  twitter?: TwitterMeta;
};

/**
 * Creates standardized meta tags for route pages
 * Prevents common meta tag structure mistakes
 */
export function createPageMeta(
  title: string,
  description: string,
  options: PageMetaOptions = {},
): MetaDescriptor[] {
  const finalTitle = title
    ? title.includes(SITE_TITLE)
      ? title
      : `${title} | ${SITE_TITLE}`
    : SITE_TITLE;
  const descriptors: MetaDescriptor[] = [{title: finalTitle}];

  if (description) {
    descriptors.push({
      name: 'description',
      content: description,
    });
  }

  if (options.canonicalUrl) {
    descriptors.push({
      tagName: 'link',
      rel: 'canonical',
      href: options.canonicalUrl,
    });
  }

  if (options.openGraph) {
    const ogTitle = options.openGraph.title ?? finalTitle;
    const ogDescription = options.openGraph.description ?? description;
    if (ogTitle) {
      descriptors.push({property: 'og:title', content: ogTitle});
    }
    if (ogDescription) {
      descriptors.push({property: 'og:description', content: ogDescription});
    }
    if (options.openGraph.image) {
      descriptors.push({
        property: 'og:image',
        content: options.openGraph.image,
      });
    }
    if (options.openGraph.type) {
      descriptors.push({property: 'og:type', content: options.openGraph.type});
    }
    if (options.openGraph.url) {
      descriptors.push({property: 'og:url', content: options.openGraph.url});
    }
  }

  if (options.twitter) {
    const card =
      options.twitter.card ??
      (options.twitter.image ? 'summary_large_image' : 'summary');
    descriptors.push({name: 'twitter:card', content: card});

    const twitterTitle = options.twitter.title ?? finalTitle;
    const twitterDescription = options.twitter.description ?? description;
    if (twitterTitle) {
      descriptors.push({name: 'twitter:title', content: twitterTitle});
    }
    if (twitterDescription) {
      descriptors.push({
        name: 'twitter:description',
        content: twitterDescription,
      });
    }
    if (options.twitter.image) {
      descriptors.push({name: 'twitter:image', content: options.twitter.image});
    }
  }

  return descriptors;
}

type CanonicalUrlOptions = {
  preserveParams?: string[];
};

export function getCanonicalUrl(
  request: Request,
  options: CanonicalUrlOptions = {},
): string {
  const url = new URL(request.url);
  const canonicalBase = CANONICAL_DOMAIN || url.origin;
  const canonicalUrl = new URL(url.pathname + url.search, canonicalBase);

  const preservedParams = new Set(
    options.preserveParams ?? ['page', 'cursor', 'direction'],
  );

  for (const key of canonicalUrl.searchParams.keys()) {
    if (!preservedParams.has(key)) {
      canonicalUrl.searchParams.delete(key);
    }
  }

  canonicalUrl.hash = '';
  return canonicalUrl.toString();
}

export function getBaseUrl(request: Request): string {
  return new URL(request.url).origin;
}
