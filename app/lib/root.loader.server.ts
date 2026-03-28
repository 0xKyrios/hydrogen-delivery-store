/**
 * Root loader helper functions - server-only.
 *
 * Extracted from `app/root.tsx` to keep the route module focused on
 * orchestration and rendering.
 */

import {
  type DeliveryTiersConfig,
  DEFAULT_DELIVERY_TIERS,
} from '~/lib/types/delivery';
import type {Route} from '../+types/root';
import {
  FOOTER_QUERY,
  HEADER_QUERY,
  NAV_FEATURED_HAPPENINGS_QUERY,
} from '~/lib/fragments';
import type {NavFeaturedArticleFragment} from 'storefrontapi.generated';
import {FEATURED_NAV_BLOG_HANDLE} from '~/lib/blog/constants';
import {getAvailabilityOverrides} from '~/lib/services/availabilityOverrides.server';
import {getSeasonalEvent} from '~/lib/services/seasonalEvent.server';
import {fetchDeliveryVariants} from '~/lib/utils/deliveryVariants';
import {logger} from '~/lib/utils/logger.server';

function parseDeliveryTiers(
  metafieldValue: string | null | undefined,
): DeliveryTiersConfig {
  if (!metafieldValue) return DEFAULT_DELIVERY_TIERS;

  try {
    return JSON.parse(metafieldValue) as DeliveryTiersConfig;
  } catch (error) {
    logger.error('Failed to parse deliveryTiers metafield', error);
    return DEFAULT_DELIVERY_TIERS;
  }
}

/**
 * Load data necessary for rendering content above the fold. This is critical data
 * needed to render the page. If unavailable, the page should 400 or 500.
 */
export async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;

  const [
    header,
    availabilityOverrides,
    seasonalEvent,
    deliveryVariantMap,
    navFeaturedHappenings,
  ] = await Promise.all([
    storefront.query(HEADER_QUERY, {cache: storefront.CacheLong()}),
    getAvailabilityOverrides(storefront),
    getSeasonalEvent(storefront),
    fetchDeliveryVariants(storefront),
    storefront.query(NAV_FEATURED_HAPPENINGS_QUERY, {
      cache: storefront.CacheNone(),
      variables: {
        blogHandle: FEATURED_NAV_BLOG_HANDLE,
        first: 50,
      },
    }),
  ]);

  const deliveryTiers = parseDeliveryTiers(header.shop.deliveryTiers?.value);

  return {
    featuredHappenings:
      (navFeaturedHappenings.blog?.articles
        .nodes as NavFeaturedArticleFragment[]) ?? [],
    header,
    availabilityOverrides,
    seasonalEvent,
    deliveryTiers,
    deliveryVariantMap,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If unavailable, the page should still 200.
 * Do not throw errors here, as it will cause the page to 500.
 */
export function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, cart} = context;

  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {footerMenuHandle: 'footer'},
    })
    .catch((error: Error) => {
      logger.error('Footer query failed', error);
      return null;
    });

  return {
    cart: cart.get(),
    footer,
  };
}
