import type {FulfillmentMethod} from '~/lib/types/order';
import {SITE} from '~/lib/config/site';

export const ANCHOR_SKU_PREFIX = 'METHOD-';

/**
 * Product handles for anchor products - used to filter them from product listings
 */
export const ANCHOR_PRODUCT_HANDLES = [
  SITE.shopify.anchorProducts.pickup.handle,
  SITE.shopify.anchorProducts.delivery.handle,
] as const;

/**
 * Anchor product configuration for fulfillment methods.
 *
 * Note: The delivery variantId is a placeholder - delivery variants are fetched
 * dynamically from Shopify via `fetchDeliveryVariants()` to support date-specific
 * pricing and availability. Only pickup uses the hardcoded variantId.
 */
export const ANCHOR_PRODUCTS: Record<
  FulfillmentMethod,
  {sku: string; variantId: string; handle: string}
> = {
  pickup: {
    sku: 'METHOD-PICKUP',
    handle: SITE.shopify.anchorProducts.pickup.handle,
    variantId: SITE.shopify.anchorProducts.pickup.variantId,
  },
  delivery: {
    sku: 'METHOD-DELIVERY',
    handle: SITE.shopify.anchorProducts.delivery.handle,
    variantId: SITE.shopify.anchorProducts.delivery.variantId,
  },
} as const;
