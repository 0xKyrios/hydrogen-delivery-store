import type {GTMItem} from './useGTM';

// Extract SKU with fallback to GID (same logic as useGTM.ts)
function extractContentId(
  productId: string,
  variantId?: string,
  sku?: string,
): string {
  // Prefer SKU if available
  if (sku && sku.trim() !== '') {
    return sku;
  }
  // Fallback to numeric ID from GID when available
  if (variantId) {
    // Extract just the numeric ID from the GID if possible
    const match = variantId.match(/ProductVariant\/(\d+)/);
    if (match?.[1]) {
      return match[1];
    }
  }
  // Last resort: use product GID
  const productMatch = productId.match(/Product\/(\d+)/);
  if (productMatch?.[1]) {
    return productMatch[1];
  }
  // If no match, return the full GID
  return productId;
}

function getContentIdForType({
  productId,
  variantId,
  sku,
}: {
  productId: string;
  variantId?: string;
  sku?: string;
  contentType: 'product' | 'product_group';
}): string {
  return extractContentId(productId, variantId, sku);
}

function getContentIds(
  items: GTMItem[],
  contentType: 'product' | 'product_group',
): string[] {
  return items.map((item) =>
    getContentIdForType({
      productId: item.item_id,
      variantId: item.item_variant_id,
      sku: item.item_sku,
      contentType,
    }),
  );
}

/**
 * Track a page view event.
 */
function trackPageView(): void {
  if (typeof window === 'undefined' || !window.fbq) return;

  window.fbq('track', 'PageView');
}

/**
 * Track a ViewContent event (product view).
 * @param items - Array of GTM items being viewed
 * @param value - Total value of the items
 * @param currency - Currency code (e.g., 'USD')
 * @param contentType - 'product' for specific variants, 'product_group' for product pages
 */
function trackViewContent(
  items: GTMItem[],
  value: number,
  currency: string,
  contentType: 'product' | 'product_group' = 'product',
): void {
  if (typeof window === 'undefined' || !window.fbq) return;

  const contentIds = getContentIds(items, contentType);

  window.fbq('track', 'ViewContent', {
    content_ids: contentIds,
    content_type: contentType,
    value,
    currency,
  });
}

/**
 * Track an AddToCart event.
 * CRITICAL: Uses SKU-based content_ids for proper catalog matching.
 * @param items - Array of GTM items being added to cart
 * @param value - Total value of the items
 * @param currency - Currency code (e.g., 'USD')
 */
function trackAddToCart(
  items: GTMItem[],
  value: number,
  currency: string,
): void {
  if (typeof window === 'undefined' || !window.fbq) return;

  const contentIds = getContentIds(items, 'product');

  window.fbq('track', 'AddToCart', {
    content_ids: contentIds,
    content_type: 'product',
    value,
    currency,
  });
}

/**
 * Track an InitiateCheckout event.
 * @param items - Array of GTM items in checkout
 * @param value - Total value of the checkout
 * @param currency - Currency code (e.g., 'USD')
 */
function trackInitiateCheckout(
  items: GTMItem[],
  value: number,
  currency: string,
): void {
  if (typeof window === 'undefined' || !window.fbq) return;

  const contentIds = getContentIds(items, 'product_group');

  window.fbq('track', 'InitiateCheckout', {
    content_ids: contentIds,
    content_type: 'product_group',
    value,
    currency,
  });
}

/**
 * Track a Purchase event.
 * @param orderId - The order ID for deduplication
 * @param value - Total value of the purchase
 * @param currency - Currency code (e.g., 'USD')
 * @param items - Array of GTM items purchased
 */
function trackPurchase(
  orderId: string,
  value: number,
  currency: string,
  items: GTMItem[],
): void {
  if (typeof window === 'undefined' || !window.fbq) return;

  const contentIds = getContentIds(items, 'product_group');

  window.fbq('track', 'Purchase', {
    content_ids: contentIds,
    content_type: 'product_group',
    value,
    currency,
    content_name: `Order ${orderId}`,
  });
}

const metaPixel = {
  trackPageView,
  trackViewContent,
  trackAddToCart,
  trackInitiateCheckout,
  trackPurchase,
};

/**
 * Hook to access Meta Pixel tracking functions.
 * @returns Object with tracking functions
 */
export function useMetaPixel() {
  return metaPixel;
}
