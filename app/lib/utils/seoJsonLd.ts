import {CANONICAL_DOMAIN, SITE_TITLE} from '~/lib/constants';
import {SITE} from '~/lib/config/site';

export type JsonLd = Record<string, unknown>;

type BreadcrumbItem = {
  name: string;
  url: string;
  position: number;
};

type ItemListEntry = {
  name: string;
  url: string;
  position: number;
};

export function buildOrganizationJsonLd({
  name,
  url,
  logoUrl,
  sameAs,
}: {
  name: string;
  url: string;
  logoUrl?: string;
  sameAs?: string[];
}): JsonLd {
  const jsonLd: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
  };

  if (logoUrl) {
    jsonLd.logo = logoUrl;
  }

  if (sameAs && sameAs.length > 0) {
    jsonLd.sameAs = sameAs;
  }

  return jsonLd;
}

export function buildWebSiteJsonLd({
  name,
  url,
  searchUrl,
}: {
  name: string;
  url: string;
  searchUrl?: string;
}): JsonLd {
  const jsonLd: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url,
  };

  if (searchUrl) {
    jsonLd.potentialAction = {
      '@type': 'SearchAction',
      target: searchUrl,
      'query-input': 'required name=search_term_string',
    };
  }

  return jsonLd;
}

export function buildProductJsonLd({
  name,
  description,
  url,
  imageUrl,
  sku,
  brand,
  price,
  priceCurrency,
  availability,
}: {
  name: string;
  description?: string;
  url: string;
  imageUrl?: string;
  sku?: string;
  brand?: string;
  price?: string;
  priceCurrency?: string;
  availability?: string;
}): JsonLd {
  const jsonLd: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    url,
  };

  if (description) {
    jsonLd.description = description;
  }

  if (imageUrl) {
    jsonLd.image = [imageUrl];
  }

  if (sku) {
    jsonLd.sku = sku;
  }

  if (brand) {
    jsonLd.brand = {
      '@type': 'Brand',
      name: brand,
    };
  }

  if (price && priceCurrency) {
    jsonLd.offers = {
      '@type': 'Offer',
      price,
      priceCurrency,
      url,
      availability: availability ?? 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    };
  }

  return jsonLd;
}

export function buildBreadcrumbListJsonLd(items: BreadcrumbItem[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildItemListJsonLd(items: ItemListEntry[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item) => ({
      '@type': 'ListItem',
      position: item.position,
      name: item.name,
      url: item.url,
    })),
  };
}

export function buildArticleJsonLd({
  headline,
  description,
  url,
  imageUrl,
  datePublished,
  authorName,
  publisherName,
  publisherLogoUrl,
}: {
  headline: string;
  description?: string;
  url: string;
  imageUrl?: string;
  datePublished?: string;
  authorName?: string;
  publisherName?: string;
  publisherLogoUrl?: string;
}): JsonLd {
  const jsonLd: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    url,
  };

  if (description) {
    jsonLd.description = description;
  }

  if (imageUrl) {
    jsonLd.image = [imageUrl];
  }

  if (datePublished) {
    jsonLd.datePublished = datePublished;
  }

  if (authorName) {
    jsonLd.author = {
      '@type': 'Person',
      name: authorName,
    };
  }

  if (publisherName) {
    const publisher: JsonLd = {
      '@type': 'Organization',
      name: publisherName,
    };

    if (publisherLogoUrl) {
      publisher.logo = {
        '@type': 'ImageObject',
        url: publisherLogoUrl,
      };
    }

    jsonLd.publisher = publisher;
  }

  return jsonLd;
}

export function getStandardArticleJsonLd(
  article: {
    title: string;
    excerpt?: string | null;
    seo?: {description?: string | null} | null;
    image?: {url?: string | null} | null;
    publishedAt?: string | null;
    author?: {name?: string} | null;
  },
  canonicalUrl: string,
): JsonLd | undefined {
  if (!canonicalUrl) return undefined;

  return buildArticleJsonLd({
    headline: article.title,
    description: article.excerpt || article.seo?.description || undefined,
    url: canonicalUrl,
    imageUrl:
      article.image?.url || `${CANONICAL_DOMAIN}${SITE.logos.horizontal}`,
    datePublished: article.publishedAt || undefined,
    authorName: article.author?.name || SITE_TITLE,
    publisherName: SITE_TITLE,
    publisherLogoUrl: `${CANONICAL_DOMAIN}${SITE.logos.primary}`,
  });
}

type FAQItem = {
  question: string;
  answer: string;
};

export function buildFAQPageJsonLd(items: FAQItem[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
