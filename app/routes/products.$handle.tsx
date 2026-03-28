import {redirect} from 'react-router';
import type {Route} from './+types/products.$handle';
import {getSelectedProductOptions} from '@shopify/hydrogen';
import {PRODUCT_QUERY} from '~/lib/fragments';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {ANCHOR_PRODUCT_HANDLES} from '~/lib/config/anchorProducts';
import {SITE} from '~/lib/config/site';
import {getAvailabilityOverrides} from '~/lib/services/availabilityOverrides.server';
import {getSeasonalEvent} from '~/lib/services/seasonalEvent.server';
import {calculateAvailability} from '~/lib/utils/availability.server';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {parseProductMetafields} from '~/lib/utils/metafields.server';
import {parseOrderCookie} from '~/lib/utils/orderCookie.server';
import {ProductDetail} from '~/components/ProductDetail';

const TEMP_DELISTED_PRODUCT_HANDLES = new Set<string>();

export const meta: Route.MetaFunction = ({data}) => {
  if (!data?.product) {
    return [{title: `Product | ${SITE.name}`}];
  }

  const {product, canonicalUrl, baseUrl} = data;
  const description =
    product.seo?.description || product.description?.slice(0, 155) || '';
  const imageUrl =
    product.featuredImage?.url || product.images?.nodes?.[0]?.url;
  const socialImage =
    imageUrl || (baseUrl ? `${baseUrl}${SITE.logos.primary}` : undefined);

  return createPageMeta(`${product.title} | ${SITE.name}`, description, {
    canonicalUrl,
    openGraph: {
      title: product.seo?.title || product.title,
      description,
      image: socialImage,
      url: canonicalUrl,
      type: 'product',
    },
    twitter: {
      title: product.seo?.title || product.title,
      description,
      image: socialImage,
    },
  });
};

export async function loader(args: Route.LoaderArgs) {
  // Placeholder for any future non-critical route data.
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page.
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  // Return 404 for anchor products (hidden fulfillment method products)
  if (
    ANCHOR_PRODUCT_HANDLES.includes(
      handle as (typeof ANCHOR_PRODUCT_HANDLES)[number],
    )
  ) {
    throw new Response(null, {status: 404});
  }

  const [orderCookieResult, {product}, availabilityOverrides, seasonalEvent] =
    await Promise.all([
      parseOrderCookie(request),
      storefront.query(PRODUCT_QUERY, {
        variables: {
          handle,
          selectedOptions: getSelectedProductOptions(request),
        },
      }),
      getAvailabilityOverrides(storefront),
      getSeasonalEvent(storefront),
    ]);
  const orderSelection = orderCookieResult.selection;

  if (!product?.id) {
    if (TEMP_DELISTED_PRODUCT_HANDLES.has(handle)) {
      throw redirect('/products', {status: 302});
    }

    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  const metafields = parseProductMetafields(product);
  const productTags = product.tags?.filter(Boolean) ?? [];
  const availability = orderSelection
    ? calculateAvailability(
        orderSelection,
        metafields.blackoutDates || undefined,
        productTags,
        availabilityOverrides,
        seasonalEvent,
        product.productType,
      )
    : {available: true};

  return {
    product,
    availability,
    selectedDate: orderSelection?.date,
    canonicalUrl: getCanonicalUrl(request),
    baseUrl: getBaseUrl(request),
    seasonalEvent,
  };
}

/**
 * Placeholder for non-critical data needed by this route.
 * Keep this synchronous until the route is intentionally updated to return deferred promises.
 */
function loadDeferredData(_: Route.LoaderArgs) {
  return {};
}

export default function Product() {
  return <ProductDetail />;
}
