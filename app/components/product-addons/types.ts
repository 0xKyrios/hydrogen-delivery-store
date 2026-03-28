import type {ReactNode} from 'react';
import type {CurrencyCode, Maybe} from '@shopify/hydrogen/storefront-api-types';

/**
 * Variant reference from metafield - used for both paid and complimentary add-ons
 */
export interface AddonVariantRef {
  id: string;
  title: string;
  availableForSale: boolean;
  price: {
    amount: string;
    currencyCode: CurrencyCode;
  };
  product: {
    id: string;
    title: string;
    handle: string;
    tags?: Maybe<string[]>;
  };
}

/**
 * Complimentary add-on variant reference (same structure as paid add-ons)
 */
export type ComplimentaryAddon = AddonVariantRef;

export interface AddOnsSectionProps {
  variants: AddonVariantRef[];
  quantities: Map<string, number>;
  onQuantityChange: (variantId: string, quantity: number) => void;
  defaultCollapsed?: boolean;
}

export interface AddOnCartLineInput {
  merchandiseId: string;
  quantity: number;
  /** Parent relationship for nested cart lines (Storefront API 2025-10) */
  parent?: {merchandiseId?: string; lineId?: string};
  selectedVariant: {
    id: string;
    title: string;
    price?: {amount: string; currencyCode: CurrencyCode};
    product: {id: string; title: string; handle: string; tags?: string[]};
  };
  attributes: Array<{key: string; value: string}>;
}

export interface AddOnsPanelProps {
  variants: AddonVariantRef[];
  /** The variant ID of the parent product (for nested cart lines) */
  parentMerchandiseId: string;
  /** Optional bundle ID for parent/child linkage */
  bundleId?: string;
  mainQuantity?: number;
  defaultCollapsed?: boolean;
  children: (props: {
    addonsTotalPrice: number;
    addonCartLines: AddOnCartLineInput[];
  }) => ReactNode;
}

export interface AddOnItemProps {
  variant: AddonVariantRef;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  maxQuantity?: number;
}

export interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}
