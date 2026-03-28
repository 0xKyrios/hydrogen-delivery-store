import {deriveProductExperience} from '~/lib/productExperience';
import {extractFilterCategories} from '~/lib/utils/tagUtils';
import type {EnrichedProduct, MenuProduct} from '~/lib/types/product';

export function enrichProduct(product: MenuProduct): EnrichedProduct {
  const tags = product.tags ?? [];
  const preset = deriveProductExperience(tags, product.productType);
  const filterCategories = extractFilterCategories(tags);

  return {
    ...product,
    preset,
    filterCategories,
  };
}

/**
 * Extract the first non-empty paragraph from a product description string.
 */
export function extractFirstParagraph(description?: string | null): string {
  if (!description) return '';

  for (const paragraph of description.split(/\r?\n+/)) {
    const trimmed = paragraph.trim();
    if (trimmed) return trimmed;
  }

  return '';
}
