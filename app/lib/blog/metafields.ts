export interface ArticleMetafields {
  subtitle: string | null;
  heroImageCaption: string | null;
  authorBio: string | null;
  readingTimeMinutes: number | null;
}

interface RawMetafield {
  namespace: string;
  key: string;
  value: string | null;
  type?: string;
}

interface ArticleWithMetafields {
  metafields?: Array<RawMetafield | null> | null;
}

export function parseArticleMetafields(
  article: ArticleWithMetafields | null | undefined,
): ArticleMetafields {
  if (!article) {
    return {
      subtitle: null,
      heroImageCaption: null,
      authorBio: null,
      readingTimeMinutes: null,
    };
  }

  const metafields = article.metafields ?? [];

  return {
    subtitle: extractMetafieldValue(metafields, 'custom', 'subtitle'),
    heroImageCaption: extractMetafieldValue(
      metafields,
      'custom',
      'hero_image_caption',
    ),
    authorBio: extractMetafieldValue(metafields, 'article', 'author_bio'),
    readingTimeMinutes: parseReadingTime(
      extractMetafieldValue(metafields, 'article', 'reading_time_minutes'),
    ),
  };
}

function extractMetafieldValue(
  metafields: Array<RawMetafield | null>,
  namespace: string,
  key: string,
): string | null {
  return (
    metafields.find((f) => f?.namespace === namespace && f?.key === key)
      ?.value ?? null
  );
}

function parseReadingTime(value: string | null): number | null {
  if (!value) return null;
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
