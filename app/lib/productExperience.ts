import type {ProductCategoryKey} from '~/lib/config/productCategories';
import {
  hasExactTag,
  hasTagSubstring,
  normalizeTagValue,
} from '~/lib/utils/tagUtils';

export type ProductExperienceKey = ProductCategoryKey;

export type ProductExperiencePreset = {
  label: string;
  highlightSet: ProductExperienceKey;
  badgeLabel?: string;
};

export const PRODUCT_EXPERIENCE_PRESETS: Record<
  ProductExperienceKey,
  ProductExperiencePreset
> = {
  seasonal: {
    label: 'Seasonal Collection',
    highlightSet: 'seasonal',
    badgeLabel: 'Seasonal',
  },
  featured: {
    label: 'Featured Products',
    highlightSet: 'featured',
    badgeLabel: 'Featured',
  },
  standard: {
    label: 'Standard Collection',
    highlightSet: 'standard',
    badgeLabel: 'Standard',
  },
  limited: {
    label: 'Limited Edition',
    highlightSet: 'limited',
    badgeLabel: 'Limited',
  },
  accessories: {
    label: 'Accessories',
    highlightSet: 'accessories',
    badgeLabel: 'Accessories',
  },
  default: {
    label: 'Other Items',
    highlightSet: 'default',
  },
};

export function deriveProductExperience(
  tags: string[],
  productType?: string | null,
): ProductExperiencePreset {
  const normalizedType = normalizeTagValue(productType);

  const isSeasonal =
    hasTagSubstring(tags, 'seasonal') || normalizedType.includes('seasonal');
  const isFeatured =
    hasExactTag(tags, 'featured') || normalizedType.includes('featured');
  const isLimited =
    hasTagSubstring(tags, 'limited') || normalizedType.includes('limited');
  const isStandard =
    hasTagSubstring(tags, 'standard') || normalizedType.includes('standard');
  const isAccessories =
    hasTagSubstring(tags, 'accessories') ||
    normalizedType.includes('accessories');

  // Seasonal takes highest priority when present.
  // Note: Seasonal products have distinct display experience but use STANDARD availability:
  // - Standard 1-day cutoff (not 2-day like featured)
  // - Available any day (not restricted like limited)
  // This allows seasonal items to be ordered with flexible timing.
  if (isSeasonal) {
    return PRODUCT_EXPERIENCE_PRESETS.seasonal;
  }

  // Featured products
  if (isFeatured) {
    return PRODUCT_EXPERIENCE_PRESETS.featured;
  }

  if (isLimited) {
    return PRODUCT_EXPERIENCE_PRESETS.limited;
  }

  if (isStandard && !isAccessories) {
    return PRODUCT_EXPERIENCE_PRESETS.standard;
  }

  if (isAccessories && !isStandard) {
    return PRODUCT_EXPERIENCE_PRESETS.accessories;
  }

  if (isStandard && isAccessories) {
    return PRODUCT_EXPERIENCE_PRESETS.standard;
  }

  return PRODUCT_EXPERIENCE_PRESETS.default;
}
