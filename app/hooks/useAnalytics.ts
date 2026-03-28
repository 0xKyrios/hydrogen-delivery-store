import type {OptimisticCart} from '@shopify/hydrogen';
import type {Location} from 'react-router';
import type {
  CartApiQueryFragment,
  ProductVariantFragment,
} from 'storefrontapi.generated';
import {useEffect, useRef} from 'react';
import {useLocation} from 'react-router';
import {useGTM, type GTMItem} from './useGTM';
import {useMetaPixel} from './useMetaPixel';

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

function toMetaPixelItem(line: CartLine, quantity: number): GTMItem {
  const unitPrice = parseFloat(line.cost.totalAmount.amount) / (quantity || 1);

  return {
    item_id: line.merchandise.product.id,
    item_name: line.merchandise.product.title,
    item_variant:
      line.merchandise.title !== 'Default Title'
        ? line.merchandise.title
        : undefined,
    item_variant_id: line.merchandise.id,
    item_sku: line.merchandise.sku || undefined,
    price: unitPrice,
    quantity,
    item_brand: line.merchandise.product.vendor || undefined,
    currency: line.cost.totalAmount.currencyCode,
  };
}

function getTrackableCartLines(cart: Cart): CartLine[] {
  if (!cart?.lines?.nodes) {
    return [];
  }

  return cart.lines.nodes.filter((line): line is CartLine =>
    Boolean(
      line &&
      (line as CartLine).cost?.totalAmount?.amount &&
      (line as CartLine).merchandise?.product?.id,
    ),
  );
}

/**
 * Unified Analytics Hook
 *
 * Integrates Google Tag Manager (GTM) and Meta Pixel tracking.
 * - GTM: Primary tracking for GA4 and TikTok (via GTM tags)
 * - Meta Pixel: Direct pixel firing for Facebook/Meta advertising
 *
 * Meta tracking is wrapped in try-catch to ensure GTM continues working
 * even if Meta pixel calls fail.
 *
 * @example
 * ```tsx
 * const {trackViewItem, trackAddToCart, trackBeginCheckout} = useAnalytics();
 * ```
 */
export function useAnalytics() {
  const gtm = useGTM();
  const meta = useMetaPixel();

  function trackViewItem(
    productId: string,
    productTitle: string,
    variant?: Pick<ProductVariantFragment, 'id' | 'sku' | 'title' | 'price'>,
    vendor?: string,
    hasVariants: boolean = false,
    eventId?: string,
  ): void {
    // GTM tracking
    gtm.trackViewItem(
      productId,
      productTitle,
      variant,
      vendor,
      hasVariants,
      eventId,
    );

    // Meta Pixel tracking (direct pixel firing)
    try {
      const price = variant?.price ? parseFloat(variant.price.amount) : 0;
      const currency = variant?.price?.currencyCode || 'USD';
      const contentType = hasVariants ? 'product_group' : 'product';

      // Transform to GTMItem format for Meta Pixel
      const items: GTMItem[] = [
        {
          item_id: productId,
          item_name: productTitle,
          item_variant:
            variant?.title && variant.title !== 'Default Title'
              ? variant.title
              : undefined,
          item_variant_id: variant?.id,
          item_sku: variant?.sku || undefined,
          price,
          quantity: 1,
          item_brand: vendor,
          currency,
        },
      ];

      meta.trackViewContent(items, price, currency, contentType);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Analytics] Meta trackViewContent failed:', error);
      }
    }
  }

  function trackAddToCart(
    items: GTMItem[],
    value: number,
    currency: string,
    eventId?: string,
  ): void {
    // GTM tracking
    gtm.trackAddToCart(items, value, currency, eventId);

    // Meta Pixel tracking (direct pixel firing) - CRITICAL for accurate conversion tracking
    try {
      meta.trackAddToCart(items, value, currency);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Analytics] Meta trackAddToCart failed:', error);
      }
    }
  }

  function trackRemoveFromCart(
    items: GTMItem[],
    value: number,
    currency: string,
  ): void {
    // GTM tracking only (no Meta Pixel equivalent needed)
    gtm.trackRemoveFromCart(items, value, currency);
  }

  function trackCartLineRemoval(line: CartLine): void {
    // GTM tracking only (no Meta Pixel equivalent needed)
    gtm.trackCartLineRemoval(line);
  }

  function trackCartLineQuantityDelta(
    line: CartLine,
    quantityDelta: number,
  ): void {
    // GTM tracking
    gtm.trackCartLineQuantityDelta(line, quantityDelta);

    // Meta Pixel tracking only for additions (quantityDelta > 0)
    if (quantityDelta > 0) {
      try {
        const quantityAdded = Math.abs(quantityDelta);
        // Use line.quantity (full line total) to calculate unit price correctly
        const item = toMetaPixelItem(line, line.quantity);
        // Calculate value for only the added quantity, not the full line
        const value = item.price * quantityAdded;
        const items: GTMItem[] = [{...item, quantity: quantityAdded}];

        meta.trackAddToCart(items, value, line.cost.totalAmount.currencyCode);
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Analytics] Meta trackAddToCart failed:', error);
        }
      }
    }
  }

  function trackViewCart(cart: Cart, eventId?: string): void {
    // GTM tracking only. Meta's standard events do not have a cart-open equivalent,
    // and mapping this to ViewContent corrupts product-view reporting.
    gtm.trackViewCart(cart, eventId);
  }

  function trackBeginCheckout(cart: Cart, eventId?: string): void {
    // GTM tracking
    gtm.trackBeginCheckout(cart, eventId);

    // Meta Pixel tracking (direct pixel firing)
    try {
      if (!cart?.cost?.totalAmount?.amount || !cart?.lines?.nodes) return;

      const value = parseFloat(cart.cost.totalAmount.amount);
      const currency = cart.cost.totalAmount.currencyCode ?? 'USD';
      const items: GTMItem[] = getTrackableCartLines(cart).map((line) =>
        toMetaPixelItem(line, line.quantity || 0),
      );

      if (items.length > 0 && value > 0) {
        meta.trackInitiateCheckout(items, value, currency);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Analytics] Meta trackInitiateCheckout failed:', error);
      }
    }
  }

  function trackPurchase(
    orderId: string,
    value: number,
    currency: string,
    items: GTMItem[],
  ): void {
    try {
      meta.trackPurchase(orderId, value, currency, items);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Analytics] Meta trackPurchase failed:', error);
      }
    }
  }

  function trackPageView(
    location: Location,
    title?: string,
    eventId?: string,
  ): void {
    // GTM tracking
    gtm.trackPageView(location, title, eventId);

    // Meta Pixel PageView for SPA navigation (initial PageView handled by base pixel code)
    try {
      meta.trackPageView();
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Analytics] Meta trackPageView failed:', error);
      }
    }
  }

  function generateEventId(): string {
    return gtm.generateEventId();
  }

  return {
    trackViewItem,
    trackAddToCart,
    trackRemoveFromCart,
    trackCartLineRemoval,
    trackCartLineQuantityDelta,
    trackViewCart,
    trackBeginCheckout,
    trackPurchase,
    trackPageView,
    generateEventId,
  };
}

/**
 * Unified page tracking hook for SPA route changes.
 * Tracks page views to both GTM and Meta Pixel on client-side navigation.
 * Initial page load is handled by GTM's 'All Pages' trigger and Meta's base pixel.
 */
export function usePageTracking(enabled: boolean = true): void {
  const location = useLocation();
  const {trackPageView} = useAnalytics();
  const {pathname, search} = location;
  const currentPath = pathname + search;
  const trackPageViewRef = useRef(trackPageView);

  useEffect(() => {
    trackPageViewRef.current = trackPageView;
  }, [trackPageView]);

  // Initialize with current path to avoid duplicate tracking on first load
  const previousPathRef = useRef<string>(
    enabled && typeof window !== 'undefined' ? currentPath : '',
  );

  useEffect(() => {
    // Skip tracking if disabled or server-side
    if (!enabled || typeof window === 'undefined') return;

    const trackedLocation = {
      pathname,
      search,
      hash: '',
      state: null,
      key: currentPath,
    } as Location;

    // Skip duplicate page views (same path)
    if (previousPathRef.current === currentPath) {
      return;
    }

    // Update ref before delaying to prevent race conditions
    previousPathRef.current = currentPath;

    // Small delay to allow document.title to update after navigation
    const timer = setTimeout(() => {
      trackPageViewRef.current(trackedLocation, document.title);
    }, 100);

    return () => clearTimeout(timer);
  }, [currentPath, enabled, pathname, search]);
}

export type {GTMItem};
