import type {OptimisticCart} from '@shopify/hydrogen';
import type {Location} from 'react-router';
import type {
  CartApiQueryFragment,
  ProductVariantFragment,
} from 'storefrontapi.generated';
import {useEffect, useRef} from 'react';
import {useLocation} from 'react-router';

type CartLineNode =
  | NonNullable<CartApiQueryFragment['lines']>['nodes'][number]
  | NonNullable<
      NonNullable<
        OptimisticCart<CartApiQueryFragment | null>['lines']
      >['nodes'][number]
    >;

type CartLine = CartLineNode & {
  quantity: number;
  cost: {totalAmount: {amount: string; currencyCode: string}};
  merchandise: {
    id: string;
    title: string;
    sku?: string | null;
    product: {id: string; title: string; vendor?: string | null};
  };
};
type Cart =
  | OptimisticCart<CartApiQueryFragment | null>
  | CartApiQueryFragment
  | null;

// GA4 E-commerce Types
export interface GTMItem {
  item_id: string;
  item_name: string;
  item_variant?: string;
  item_variant_id?: string;
  item_sku?: string;
  price: number;
  quantity: number;
  item_brand?: string;
  currency?: string;
}

interface GTMEvent {
  event?: string;
  event_id?: string;
  ecommerce?: {
    currency?: string;
    value?: number;
    items?: GTMItem[];
  } | null;
  page_location?: string;
  page_title?: string;
}

// Generate unique event ID for deduplication
function generateEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function calculateCartValue(items: GTMItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCurrency(items: GTMItem[], fallback = 'USD'): string {
  const itemWithCurrency = items.find((item) => Boolean(item.currency));
  return itemWithCurrency?.currency ?? fallback;
}

// Parse and validate price with dev warnings
function safeParsePrice(amount: string | undefined | null): number {
  if (!amount) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        '[GTM] Price parsing failed: amount is empty/null/undefined',
      );
    }
    return 0;
  }
  const price = parseFloat(amount);
  if (isNaN(price) || price <= 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[GTM] Price parsing failed: invalid amount="${amount}" (parsed to ${price})`,
      );
    }
    return 0;
  }
  return price;
}

// Check if price is valid
function isValidPrice(price: number): boolean {
  return !isNaN(price) && price > 0;
}

// Validate both value and item price
function validatePriceData(value: number, itemPrice: number): boolean {
  const isValid = isValidPrice(value) && isValidPrice(itemPrice);
  if (!isValid && process.env.NODE_ENV === 'development') {
    console.warn(
      `[GTM] Price validation failed: value=${value}, itemPrice=${itemPrice}`,
    );
  }
  return isValid;
}

// Calculate unit price from cart line (shared utility)
function calculateUnitPrice(totalAmount: string, quantity: number): number {
  const lineTotal = safeParsePrice(totalAmount);
  return quantity > 0 ? lineTotal / quantity : 0;
}

function formatVariantTitle(title?: string | null): string | undefined {
  return title && title !== 'Default Title' ? title : undefined;
}

function isCartLineWithMerchandise(
  line: CartLineNode | null | undefined,
): line is CartLine {
  return Boolean(
    line &&
    (line as CartLine).cost?.totalAmount?.amount &&
    (line as CartLine).merchandise?.product?.id,
  );
}

// Transform Shopify cart line to GTM item
function cartLineToGTMItem(line: CartLine): GTMItem {
  const quantity = line.quantity || 0;
  const unitPrice = calculateUnitPrice(line.cost.totalAmount.amount, quantity);

  return {
    item_id: line.merchandise.product.id,
    item_name: line.merchandise.product.title,
    item_variant: formatVariantTitle(line.merchandise.title),
    item_variant_id: line.merchandise.id,
    item_sku: line.merchandise.sku || undefined,
    price: unitPrice,
    quantity,
    item_brand: line.merchandise.product.vendor || undefined,
    currency: line.cost.totalAmount.currencyCode,
  };
}

// Transform variant data (before cart) to GTM item - used in AddToCartButton
export function variantToGTMItem(
  merchandiseId: string,
  quantity: number,
  variant?: {
    id?: string;
    sku?: string | null;
    title?: string;
    price?: {amount: string; currencyCode: string};
    product?: {id?: string; title?: string; vendor?: string};
  },
): GTMItem | null {
  if (!variant?.price?.amount || !variant?.product) return null;

  const price = safeParsePrice(variant.price.amount);
  if (price === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[GTM] Skipping add_to_cart tracking: invalid price for variant ${merchandiseId}`,
      );
    }
    return null;
  }

  return {
    item_id: variant.product.id || merchandiseId,
    item_name: variant.product.title || 'Unknown Product',
    item_variant: formatVariantTitle(variant.title),
    item_variant_id: variant.id,
    item_sku: variant.sku || undefined,
    price,
    quantity,
    item_brand: variant.product.vendor || undefined,
    currency: variant.price.currencyCode,
  };
}

// Transform cart to GTM items array
function cartToGTMItems(cart: Cart): GTMItem[] {
  if (!cart?.lines?.nodes) return [];

  return cart.lines.nodes
    .filter(isCartLineWithMerchandise)
    .map(cartLineToGTMItem);
}

// Safe dataLayer push
function pushDataLayer(event: GTMEvent): void {
  if (typeof window === 'undefined') return;

  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = [];
  }

  // Clear previous ecommerce object if this is an ecommerce event
  if (event.ecommerce) {
    window.dataLayer.push({ecommerce: null});
  }

  const payload: GTMEvent = {
    ...event,
    event_id: event.event ? (event.event_id ?? generateEventId()) : undefined,
  };

  window.dataLayer.push(payload);
}

declare global {
  interface Window {
    dataLayer?: GTMEvent[];
  }
}

function trackViewItem(
  productId: string,
  productTitle: string,
  variant?: Pick<ProductVariantFragment, 'id' | 'sku' | 'title' | 'price'>,
  vendor?: string,
  _hasVariants: boolean = false,
  eventId?: string,
): void {
  const price = variant?.price ? safeParsePrice(variant.price.amount) : 0;
  const currency = variant?.price?.currencyCode || 'USD';

  pushDataLayer({
    event: 'view_item',
    event_id: eventId,
    ecommerce: {
      currency,
      value: price,
      items: [
        {
          item_id: productId,
          item_name: productTitle,
          item_variant: formatVariantTitle(variant?.title),
          price,
          quantity: 1,
          item_brand: vendor,
          currency,
        },
      ],
    },
  });
}

function trackAddToCart(
  items: GTMItem[],
  value: number,
  currency: string,
  eventId?: string,
): void {
  pushDataLayer({
    event: 'add_to_cart',
    event_id: eventId,
    ecommerce: {
      currency,
      value,
      items,
    },
  });
}

function trackRemoveFromCart(
  items: GTMItem[],
  value: number,
  currency: string,
): void {
  pushDataLayer({
    event: 'remove_from_cart',
    ecommerce: {
      currency,
      value,
      items,
    },
  });
}

function buildTrackingPayloadFromLine(
  line: CartLine,
  quantityOverride?: number,
): {
  item: GTMItem;
  value: number;
  currency: string;
} | null {
  const item = cartLineToGTMItem(line);

  // Override quantity if provided
  if (quantityOverride !== undefined) {
    const normalizedQuantity = Math.max(quantityOverride, 0);
    if (normalizedQuantity === 0) return null;
    item.quantity = normalizedQuantity;
  }

  const value = calculateCartValue([item]);

  if (!validatePriceData(value, item.price)) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[GTM] Skipping tracking for "${item.item_name}" (ID: ${item.item_id})`,
      );
    }
    return null;
  }

  const currency = getCurrency(
    [item],
    line.cost.totalAmount.currencyCode || 'USD',
  );

  return {item, value, currency};
}

function trackCartLineRemoval(line: CartLine): void {
  const payload = buildTrackingPayloadFromLine(line);
  if (!payload) return;

  trackRemoveFromCart([payload.item], payload.value, payload.currency);
}

function trackCartLineQuantityDelta(
  line: CartLine,
  quantityDelta: number,
): void {
  if (quantityDelta === 0) return;

  const payload = buildTrackingPayloadFromLine(line, Math.abs(quantityDelta));
  if (!payload) return;

  if (quantityDelta > 0) {
    trackAddToCart([payload.item], payload.value, payload.currency);
  } else {
    trackRemoveFromCart([payload.item], payload.value, payload.currency);
  }
}

function trackViewCart(cart: Cart, eventId?: string): void {
  if (!cart?.cost?.totalAmount?.amount) return;

  const value = safeParsePrice(cart.cost.totalAmount.amount);
  if (value === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[GTM] Skipping view_cart tracking: invalid cart value');
    }
    return;
  }

  const items = cartToGTMItems(cart);
  const currency = cart.cost.totalAmount.currencyCode ?? 'USD';

  pushDataLayer({
    event: 'view_cart',
    event_id: eventId,
    ecommerce: {
      currency,
      value,
      items,
    },
  });
}

function trackBeginCheckout(cart: Cart, eventId?: string): void {
  if (!cart?.cost?.totalAmount?.amount) return;

  const value = safeParsePrice(cart.cost.totalAmount.amount);
  if (value === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        '[GTM] Skipping begin_checkout tracking: invalid cart value',
      );
    }
    return;
  }

  const items = cartToGTMItems(cart);
  const currency = cart.cost.totalAmount.currencyCode ?? 'USD';

  pushDataLayer({
    event: 'begin_checkout',
    event_id: eventId,
    ecommerce: {
      currency,
      value,
      items,
    },
  });
}

// Page view tracking function
function trackPageView(
  location: Location,
  title?: string,
  eventId?: string,
): void {
  pushDataLayer({
    event: 'page_view',
    event_id: eventId,
    page_location: location.pathname + location.search,
    page_title: title || document.title,
  });
}

/**
 * Hook to automatically track page views on route changes.
 * Call this once in your root component or layout.
 */
export function usePageTracking(enabled: boolean = true): void {
  const location = useLocation();
  // Initialize with current path to avoid duplicate tracking on first load
  // (Standard GTM 'All Pages' trigger handles the initial load)
  const previousPathRef = useRef<string>(
    enabled && typeof window !== 'undefined'
      ? location.pathname + location.search
      : '',
  );

  useEffect(() => {
    // Skip tracking if disabled or server-side
    if (!enabled || typeof window === 'undefined') return;

    const currentPath = location.pathname + location.search;

    // Skip duplicate page views (same path)
    if (previousPathRef.current === currentPath) {
      return;
    }

    // Update ref before delaying to prevent race conditions
    previousPathRef.current = currentPath;

    // Small delay to allow document.title to update after navigation
    const timer = setTimeout(() => {
      // GTM page tracking
      trackPageView(location, document.title);
    }, 100);

    return () => clearTimeout(timer);
  }, [location, enabled]);
}

export function useGTM() {
  return {
    trackViewItem,
    trackAddToCart,
    trackRemoveFromCart,
    trackCartLineRemoval,
    trackCartLineQuantityDelta,
    trackViewCart,
    trackBeginCheckout,
    trackPageView,
    generateEventId,
  };
}
