import {Analytics, getShopAnalytics} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  redirect,
} from 'react-router';
import type {Route} from './+types/root';
import appStyles from '~/styles/app.css?url';
import fontsStyles from '~/styles/fonts.css?url';
import tailwindCss from './styles/tailwind.css?url';
import sonnerStyles from 'sonner/dist/styles.css?url';
import {PageLayout} from './components/PageLayout';
import {OrderProvider} from '~/lib/contexts/OrderContext';
import {validateCart} from '~/lib/utils/cartValidation.server';
import {getBannerData} from '~/components/StoreBanner';
import {getDateAvailabilityInfo} from '~/lib/utils/dateValidation';
import {ORDER_WARNING_PREFIXES} from '~/lib/constants/orderWarnings';
import {SeoJsonLd} from '~/components/SeoJsonLd';
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from '~/lib/utils/seoJsonLd';
import {isDeliveryDateFull} from '~/lib/utils/deliveryVariants';
import {getCartCleanupTargets} from '~/lib/cart/cartCleanup.server';
import {Button} from '~/components/ui/button';
import {applyDiscountCodes} from '~/lib/utils/discountApplication.server';
import {CANONICAL_DOMAIN, SITE_TITLE} from '~/lib/constants';
import {SITE} from '~/lib/config/site';
import {
  buildMetaPixelStubScript,
  buildMetaPixelBootstrapScript,
} from '~/lib/utils/metaPixelScripts';
import {GTM_ID_PATTERN, buildGtmInlineScript} from '~/lib/utils/gtmScripts';
import {useNonceSafe} from '~/hooks/useNonceSafe';
import {loadCriticalData, loadDeferredData} from '~/lib/root.loader.server';
import {logger} from '~/lib/utils/logger.server';

export type RootLoader = typeof loader;

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // Revalidate on mutations (e.g. add to cart, login...)
  if (formMethod && formMethod !== 'GET') return true;

  // Revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    // Preload Lato Regular (primary body font)
    {
      rel: 'preload',
      as: 'font',
      type: 'font/woff2',
      href: '/fonts/lato-latin-400.woff2',
      crossOrigin: 'anonymous',
    },
    // Preload Lora Variable (primary heading font - supports weights 400-700)
    {
      rel: 'preload',
      as: 'font',
      type: 'font/woff2',
      href: '/fonts/lora-latin-variable.woff2',
      crossOrigin: 'anonymous',
    },
    // Preload hero image (LCP optimization)
    {
      rel: 'preload',
      as: 'image',
      href: '/images/hero-placeholder.svg',
      type: 'image/svg+xml',
    },
    {
      rel: 'stylesheet',
      href: fontsStyles,
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      href: '/favicon-32x32.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      href: '/favicon-16x16.png',
    },
  ];
}

function shouldDisableThirdPartyScripts(url: URL, userAgent: string): boolean {
  const isPreviewHost = url.hostname.endsWith('.myshopify.dev');
  const isCrawler = /HeadlessChrome|Lighthouse|Chrome-Lighthouse/i.test(
    userAgent,
  );
  return isPreviewHost || isCrawler;
}

export async function loader(args: Route.LoaderArgs) {
  const {request, context} = args;
  const {cart} = context;
  const url = new URL(request.url);
  const discountCode = url.searchParams.get('discount');
  const userAgent = request.headers.get('user-agent') ?? '';
  const disableThirdPartyScripts = shouldDisableThirdPartyScripts(
    url,
    userAgent,
  );

  if (discountCode) {
    const ref = url.searchParams.get('ref');
    const discountCodes = discountCode
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const {cartId, notApplicableCodes} = await applyDiscountCodes(
      cart,
      discountCodes,
      ref,
    );

    const returnUrl = new URL(url);
    returnUrl.searchParams.delete('discount');
    returnUrl.searchParams.delete('ref');

    if (notApplicableCodes.length > 0) {
      const notApplicableCodeNames = notApplicableCodes.join(', ');
      returnUrl.searchParams.set('discountError', notApplicableCodeNames);
    } else {
      returnUrl.searchParams.set('discountSuccess', 'true');
    }

    const returnPath = returnUrl.pathname + returnUrl.search;
    const headers = cartId ? cart.setCartId(cartId) : new Headers();

    return redirect(returnPath, {headers});
  }

  const bannerDataPromise = getBannerData(context.storefront);
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  const {storefront, env} = context;

  const {parseOrderCookie} = await import('~/lib/utils/orderCookie.server');
  const orderCookieResult = await parseOrderCookie(request);
  let orderSelection = orderCookieResult.selection;
  const orderWarnings = [...orderCookieResult.warnings];

  if (orderSelection?.date) {
    const availabilityInfo = getDateAvailabilityInfo(
      orderSelection.date,
      criticalData.availabilityOverrides,
      new Date(),
      criticalData.seasonalEvent,
    );

    if (!availabilityInfo.storeOpen) {
      orderSelection = {...orderSelection, date: null, slot: null};
      orderWarnings.push(ORDER_WARNING_PREFIXES.savedDateUnavailable);
    } else if (
      orderSelection.method === 'delivery' &&
      isDeliveryDateFull(orderSelection.date, criticalData.deliveryVariantMap)
    ) {
      orderSelection = {...orderSelection, date: null, slot: null};
      orderWarnings.push(ORDER_WARNING_PREFIXES.deliveryDateFull);
    }
  }

  const cartPromise = deferredData.cart.catch((error) => {
    logger.error('Cart load failed in root loader', error);
    return null;
  });

  const cartValidation = cartPromise
    .then((cartData) =>
      validateCart(
        cartData,
        orderSelection,
        criticalData.availabilityOverrides,
        criticalData.deliveryVariantMap,
      ),
    )
    .catch((error) => {
      logger.error('Cart validation failed in root loader', error);
      return null;
    });

  const cartCleanupWarnings = cartPromise
    .then((cartData) => {
      const targets = getCartCleanupTargets(
        cartData,
        criticalData.deliveryVariantMap,
        orderSelection,
      );
      return targets.warnings;
    })
    .catch(() => []);

  const gtmContainerId = disableThirdPartyScripts
    ? null
    : env.PUBLIC_GTM_CONTAINER_ID || null;
  if (gtmContainerId && !GTM_ID_PATTERN.test(gtmContainerId)) {
    throw new Error(`Invalid GTM container ID format: ${gtmContainerId}`);
  }

  const metaPixelId = disableThirdPartyScripts
    ? null
    : env.PUBLIC_META_PIXEL_ID || null;

  const bannerData = await bannerDataPromise;

  const sentryDsn = disableThirdPartyScripts ? null : env.PUBLIC_SENTRY_DSN;

  return {
    ...deferredData,
    ...criticalData,
    ...bannerData,
    orderSelection,
    orderWarnings,
    cart: cartPromise,
    hasInitialCartId: Boolean(cart.getCartId()),
    cartValidation,
    cartCleanupWarnings,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    gtmContainerId,
    metaPixelId,
    sentryDsn,
    sentryEnvironment: env.PUBLIC_SENTRY_ENVIRONMENT || 'production',
    disableThirdPartyScripts,
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      country: context.storefront.i18n.country,
      language: context.storefront.i18n.language,
    },
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonceSafe();
  const data = useRouteLoaderData<RootLoader>('root');
  const disableThirdPartyScripts = data?.disableThirdPartyScripts ?? false;
  const gtmContainerId = disableThirdPartyScripts
    ? null
    : data?.gtmContainerId || null;
  const metaPixelId = disableThirdPartyScripts
    ? null
    : data?.metaPixelId || null;
  const sentryDsn = data?.sentryDsn;
  const sentryEnvironment = data?.sentryEnvironment;

  // Use canonical domain for structured data (not the Shopify myshopify.com domain)
  const organizationJsonLd = CANONICAL_DOMAIN
    ? buildOrganizationJsonLd({
        name: SITE_TITLE,
        url: CANONICAL_DOMAIN,
        logoUrl: `${CANONICAL_DOMAIN}${SITE.logos.primary}`,
      })
    : null;
  const websiteJsonLd = CANONICAL_DOMAIN
    ? buildWebSiteJsonLd({
        name: SITE_TITLE,
        url: CANONICAL_DOMAIN,
      })
    : null;

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `window.__SENTRY_DSN__=${JSON.stringify(sentryDsn || null)};window.__SENTRY_ENV__=${JSON.stringify(sentryEnvironment || 'development')};`,
          }}
        />
        <link rel="stylesheet" href={tailwindCss}></link>
        <link rel="stylesheet" href={sonnerStyles}></link>
        <link rel="stylesheet" href={appStyles}></link>
        <Meta />
        <Links />
        {organizationJsonLd && (
          <SeoJsonLd data={organizationJsonLd} nonce={nonce} />
        )}
        {websiteJsonLd && <SeoJsonLd data={websiteJsonLd} nonce={nonce} />}
        {/* suppressHydrationWarning is needed because browsers clear nonce attributes
            from the DOM after parsing for security reasons, causing hydration mismatches */}
        {gtmContainerId && (
          <script
            suppressHydrationWarning
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: buildGtmInlineScript(gtmContainerId),
            }}
          />
        )}
        {metaPixelId && (
          <>
            {/* Meta Pixel stub - initializes immediately to queue events before script loads */}
            <script
              suppressHydrationWarning
              nonce={nonce}
              dangerouslySetInnerHTML={{
                __html: buildMetaPixelStubScript(),
              }}
            />
            {/* Meta Pixel base code - installs immediately so queued events flush before unload */}
            <script
              suppressHydrationWarning
              nonce={nonce}
              dangerouslySetInnerHTML={{
                __html: buildMetaPixelBootstrapScript(metaPixelId),
              }}
            />
          </>
        )}
      </head>
      <body className="bg-background text-foreground">
        {gtmContainerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
              height="0"
              width="0"
              title="Google Tag Manager"
              style={{display: 'none', visibility: 'hidden'}}
            />
          </noscript>
        )}
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');
  const disableThirdPartyScripts = data?.disableThirdPartyScripts ?? false;

  if (!data) {
    // During hydration recovery or when data is unavailable,
    // wrap in OrderProvider with null selection to prevent context errors
    return (
      <OrderProvider initialSelection={null}>
        <Outlet />
      </OrderProvider>
    );
  }

  // Only render Analytics.Provider when required env vars are present
  // Prevents hydration errors in dev environments without Shopify credentials
  const canProvideAnalytics =
    Boolean(data.consent?.checkoutDomain) &&
    Boolean(data.consent?.storefrontAccessToken);

  const content = (
    <OrderProvider initialSelection={data.orderSelection}>
      <PageLayout
        banners={data.banners || []}
        cart={data.cart}
        cartValidation={data.cartValidation}
        cartCleanupWarnings={data.cartCleanupWarnings}
        disableThirdPartyScripts={disableThirdPartyScripts}
        footer={data.footer}
        featuredHappenings={data.featuredHappenings}
        header={data.header}
        orderWarnings={data.orderWarnings}
        publicStoreDomain={data.publicStoreDomain}
      >
        <Outlet />
      </PageLayout>
    </OrderProvider>
  );

  if (disableThirdPartyScripts) {
    return content;
  }

  return (
    <Analytics.Provider
      cart={canProvideAnalytics ? data.cart : Promise.resolve(null)}
      shop={canProvideAnalytics ? data.shop : null}
      consent={
        canProvideAnalytics
          ? data.consent
          : {
              checkoutDomain: '',
              storefrontAccessToken: '',
              withPrivacyBanner: false,
              country: 'US',
              language: 'EN',
            }
      }
    >
      {content}
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage =
      error?.data?.message ??
      (typeof error.data === 'string'
        ? error.data
        : 'An unexpected error occurred');
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center space-y-6 px-4 text-center">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Oops</h1>
        <p className="text-lg text-muted-foreground">
          Something went wrong. Please try again later.
        </p>
      </div>

      <div className="rounded-lg border bg-muted/50 p-4 text-left font-mono text-sm text-muted-foreground">
        <p className="font-bold">Error {errorStatus}</p>
        <p className="mt-1">{errorMessage}</p>
      </div>

      <Button asChild>
        <a href="/">Back to Home</a>
      </Button>
    </div>
  );
}
