import type { ProductVariant } from '@shopify/hydrogen/storefront-api-types';

export interface VariantSelectParams {
  optionName: string;
  valueName: string;
  isSelected: boolean;
  isAvailable: boolean;
  fallbackVariant?: ProductVariant | null;
}
