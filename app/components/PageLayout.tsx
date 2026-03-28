import {Await, useLocation, useSearchParams} from 'react-router';
import {
  Suspense,
  lazy,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import type {
  FooterQuery,
  HeaderQuery,
  NavFeaturedArticleFragment,
} from 'storefrontapi.generated';
import type {CartValidationError} from '~/lib/types/order';
import {Aside} from '~/components/Aside';
import {Breadcrumbs} from '~/components/breadcrumbs';
import {CartMain} from '~/components/CartMain';
import {Header} from '~/components/Header';
import {OrderAttentionProvider} from '~/components/OrderAttentionProvider';
import {usePageTracking} from '~/hooks/useAnalytics';

const LazyFooter = lazy(() =>
  import('~/components/Footer').then((m) => ({default: m.Footer})),
);
import {Toaster} from '~/components/ui/sonner';

import {OrderSelectionUIProvider} from '~/components/order-flow/OrderSelectionProvider';
import {WhatsAppFloatingButton} from '~/components/WhatsAppFloatingButton';
import {PAGE_CONTAINER_CLASSES} from '~/lib/constants/layout';
import {
  ORDER_WARNING_PREFIXES,
  ORDER_SELECTION_WARNING_PREFIXES,
} from '~/lib/constants/orderWarnings';
import {cn} from '~/lib/utils';
import {toastOrder, toastCart} from '~/lib/toast-messages';
import {
  hasDeliveryFullWarning as checkDeliveryFullWarning,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';

/**
 * Removes a search param from the URL without navigation.
 * Used to clean up transient query params after processing.
 */
function removeSearchParam(param: string): void {
  const params = new URLSearchParams(window.location.search);
  params.delete(param);
  const search = params.toString();
  const url = search
    ? `${window.location.pathname}?${search}`
    : window.location.pathname;
  window.history.replaceState(null, '', url);
}

function FooterSkeleton() {
  return (
    <footer className="bg-surface-100 text-foreground border-t border-border">
      <div className="h-[540px] sm:h-[300px]" aria-hidden="true" />
    </footer>
  );
}

interface PageLayoutProps {
  banners: any[];
  // Using any to handle Hydrogen's CartReturn which has minor type incompatibilities
  // with CartApiQueryFragment due to lineComponents on ComponentizableCartLine

  cart: Promise<any>;
  cartValidation: Promise<CartValidationError | null>;
  cartCleanupWarnings: Promise<CartWarningInput[]>;
  disableThirdPartyScripts?: boolean;
  footer: Promise<FooterQuery | null>;
  featuredHappenings: NavFeaturedArticleFragment[];
  header: HeaderQuery;
  orderWarnings: string[];
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  banners,
  cart,
  cartValidation,
  cartCleanupWarnings,
  children = null,
  disableThirdPartyScripts = false,
  footer,
  featuredHappenings,
  header,
  orderWarnings = [],
  publicStoreDomain,
}: PageLayoutProps) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const discountError = searchParams.get('discountError');
  const discountSuccess = searchParams.get('discountSuccess');
  const isHomepage = location.pathname === '/';
  const isCartPage = location.pathname === '/cart';
  // Pages with bottom bars: products has MobileChips, homepage has StickyCTA
  const hasBottomBar = location.pathname === '/products' || isHomepage;
  const lastSelectionWarningKey = useRef('');
  const lastDiscountState = useRef<{error?: string; success?: string}>({});
  const [cleanupWarningsResolved, setCleanupWarningsResolved] = useState(false);
  const [resolvedCleanupWarnings, setResolvedCleanupWarnings] = useState<
    CartWarningInput[]
  >([]);
  const [, startTransition] = useTransition();

  // Enable automatic page view tracking on route changes
  usePageTracking(!disableThirdPartyScripts);

  // Resolve cleanup warnings promise and track resolution state
  useEffect(() => {
    startTransition(() => {
      setCleanupWarningsResolved(false);
    });
    cartCleanupWarnings
      .then((warnings) => {
        startTransition(() => {
          setResolvedCleanupWarnings(warnings);
          setCleanupWarningsResolved(true);
        });
      })
      .catch(() => {
        startTransition(() => {
          setResolvedCleanupWarnings([]);
          setCleanupWarningsResolved(true);
        });
      });
  }, [cartCleanupWarnings, startTransition]);

  // Handle discount toasts from URL params
  useEffect(() => {
    const state = lastDiscountState.current;
    const hasErrorChanged = discountError && discountError !== state.error;
    const hasSuccessChanged =
      discountSuccess && discountSuccess !== state.success;

    if (hasErrorChanged) {
      state.error = discountError;
      toastCart.discountNotApplicable(discountError);
      removeSearchParam('discountError');
    }

    if (hasSuccessChanged) {
      state.success = discountSuccess;
      toastCart.discountApplied();
      removeSearchParam('discountSuccess');
    }
  }, [discountError, discountSuccess]);

  const selectionWarnings = orderWarnings.filter((warning) =>
    ORDER_SELECTION_WARNING_PREFIXES.some((pattern) =>
      warning.startsWith(pattern),
    ),
  );
  const selectionWarningKey = selectionWarnings.join('|');

  // Check if this is a delivery-full warning from root loader
  const hasDeliveryFullSelectionWarning = selectionWarnings.some((w) =>
    w.startsWith(ORDER_WARNING_PREFIXES.deliveryDateFull),
  );

  useEffect(() => {
    if (
      !selectionWarningKey ||
      selectionWarningKey === lastSelectionWarningKey.current
    ) {
      return;
    }

    // For delivery-full warnings, wait for cleanup warnings to resolve
    // to determine if CartAside will handle the toast
    if (hasDeliveryFullSelectionWarning && !cleanupWarningsResolved) {
      return;
    }

    // Skip selectionExpired toast for delivery-full ONLY if:
    // 1. We're on cart page (CartMain handles the toast), OR
    // 2. cleanupWarnings actually contains DELIVERY_FULL (CartAside will handle it)
    // Otherwise, show selectionExpired since the user won't get feedback
    const cleanupHasDeliveryFull = checkDeliveryFullWarning(
      resolvedCleanupWarnings,
    );
    const shouldSkipToast =
      hasDeliveryFullSelectionWarning && (isCartPage || cleanupHasDeliveryFull);

    if (!shouldSkipToast) {
      toastOrder.selectionExpired();
    }

    lastSelectionWarningKey.current = selectionWarningKey;
  }, [
    selectionWarningKey,
    selectionWarnings,
    isCartPage,
    resolvedCleanupWarnings,
    cleanupWarningsResolved,
    hasDeliveryFullSelectionWarning,
  ]);

  return (
    <OrderSelectionUIProvider>
      <OrderAttentionProvider>
        <Aside.Provider>
          <div className="flex min-h-screen flex-col">
            <CartAside
              cart={cart}
              cartValidation={cartValidation}
              cartCleanupWarnings={cartCleanupWarnings}
            />
            {header && (
              <Header
                header={header}
                featuredHappenings={featuredHappenings}
                transparentMode={isHomepage}
                banners={banners}
                cart={cart}
              />
            )}
            <main className="flex-1 bg-background">
              {!isHomepage && (
                <Breadcrumbs
                  className={cn(
                    PAGE_CONTAINER_CLASSES,
                    'pt-4 sm:pt-6 pb-2 sm:pb-4',
                  )}
                />
              )}
              {children}
            </main>
            <Suspense fallback={<FooterSkeleton />}>
              <LazyFooter
                footer={footer}
                header={header}
                publicStoreDomain={publicStoreDomain}
              />
            </Suspense>
            <div className="fixed bottom-0 left-0 right-0 pointer-events-none flex justify-center pb-8 z-[9999]">
              <Toaster position="bottom-center" />
            </div>
            <WhatsAppFloatingButton
              isHomepage={isHomepage}
              hasBottomBar={hasBottomBar}
            />
          </div>
        </Aside.Provider>
      </OrderAttentionProvider>
    </OrderSelectionUIProvider>
  );
}

function CartAside({
  cart,
  cartValidation,
  cartCleanupWarnings,
}: {
  cart: PageLayoutProps['cart'];
  cartValidation: PageLayoutProps['cartValidation'];
  cartCleanupWarnings: PageLayoutProps['cartCleanupWarnings'];
}) {
  return (
    <Aside type="cart" heading="ORDER">
      <Suspense
        fallback={<p className="text-muted-foreground">Loading order ...</p>}
      >
        <Await
          resolve={cart}
          errorElement={<CartMain cart={null} layout="aside" />}
        >
          {(resolvedCart) => (
            <Suspense fallback={null}>
              <Await resolve={cartValidation} errorElement={null}>
                {(resolvedValidation) => (
                  <Suspense fallback={null}>
                    <Await resolve={cartCleanupWarnings} errorElement={null}>
                      {(resolvedCleanupWarnings) => (
                        <CartMain
                          cart={resolvedCart}
                          cartValidation={resolvedValidation}
                          cleanupWarnings={resolvedCleanupWarnings || undefined}
                          layout="aside"
                        />
                      )}
                    </Await>
                  </Suspense>
                )}
              </Await>
            </Suspense>
          )}
        </Await>
      </Suspense>
    </Aside>
  );
}

export function MarketingLayout({children}: {children: ReactNode}) {
  return <div className="marketing-page">{children}</div>;
}
