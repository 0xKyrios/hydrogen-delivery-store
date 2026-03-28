import {useRef, useCallback} from 'react';
import {
  type FetcherWithComponents,
  useRevalidator,
  useRouteLoaderData,
} from 'react-router';
import {CartForm, useAnalytics as useShopifyAnalytics} from '@shopify/hydrogen';
import {Loader2} from '~/components/icons/lucide';
import {toastCart} from '~/lib/toast-messages';
import {useAnalytics as useTrackingAnalytics} from '~/hooks/useAnalytics';
import {useFetcherTrackingWithErrors} from '~/hooks/useFetcherTracking';
import {useEnsureOrderSelection} from '~/hooks/useEnsureOrderSelection';
import {logger} from '~/lib/utils/logger.client';
import {
  NOT_ENOUGH_STOCK_WARNING_CODE,
  OUT_OF_STOCK_WARNING_CODE,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';
import {
  computeAcceptedGTMItems,
  type EnhancedCartLineInput,
  type TrackableCart,
} from '~/lib/utils/addToCartTracking';
import {cn} from '~/lib/utils';
import type {RootLoader} from '~/root';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

interface CartActionData {
  cart?: CartApiQueryFragment | null;
  errors?: Array<{message: string}>;
  warnings?: CartWarningInput[];
}

function CartFormContent({
  fetcher,
  analytics,
  children,
  className,
  disabled,
  lines,
  onClick,
  onSuccess,
  loadingText = 'Adding...',
  submitRef,
}: {
  fetcher: FetcherWithComponents<CartActionData>;
  analytics?: unknown;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  lines: Array<EnhancedCartLineInput>;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onSuccess?: () => void;
  loadingText?: string;
  submitRef: React.MutableRefObject<(() => void) | null>;
}) {
  const {trackAddToCart} = useTrackingAnalytics();
  const {cart: analyticsCart} = useShopifyAnalytics();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const revalidator = useRevalidator();
  const submittedLinesRef = useRef<Array<EnhancedCartLineInput>>(lines);
  const submittedCartRef = useRef<TrackableCart>(null);
  const hadNoCartBeforeSubmitRef = useRef(false);
  const onSuccessRef = useRef(onSuccess);
  const isLoading = fetcher.state !== 'idle';

  // Keep refs updated with latest values
  submittedLinesRef.current = lines;
  onSuccessRef.current = onSuccess;

  // Expose submit function for programmatic submission after cascade completion
  submitRef.current = () => {
    if (fetcher.state !== 'idle') return;
    submittedCartRef.current = analyticsCart as TrackableCart;
    hadNoCartBeforeSubmitRef.current =
      rootData?.hasInitialCartId === false && analyticsCart == null;
    const formData: Record<string, string> = {
      [CartForm.INPUT_NAME]: JSON.stringify({
        action: CartForm.ACTIONS.LinesAdd,
        inputs: {lines: submittedLinesRef.current},
      }),
    };
    if (analytics) {
      formData.analytics = JSON.stringify(analytics);
    }
    void fetcher.submit(formData, {method: 'post', action: '/cart'});
  };

  const handleSuccess = useCallback(() => {
    if (lines.length === 0) return;

    const warnings = fetcher.data?.warnings;
    const quantityAdjustedWarning = warnings?.find(
      (warning) => warning?.code === NOT_ENOUGH_STOCK_WARNING_CODE,
    );

    const hasOutOfStockWarning = Boolean(
      warnings?.some((warning) => warning?.code === OUT_OF_STOCK_WARNING_CODE),
    );

    const gtmItems = computeAcceptedGTMItems(
      lines,
      submittedCartRef.current,
      fetcher.data?.cart,
      warnings,
      hadNoCartBeforeSubmitRef.current,
    );

    if (gtmItems.length > 0) {
      const totalValue = gtmItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      const currency =
        gtmItems.find((item) => item.currency)?.currency ?? 'USD';
      trackAddToCart(gtmItems, totalValue, currency);
    }

    if (quantityAdjustedWarning) {
      toastCart.quantityAdjusted(quantityAdjustedWarning.message ?? undefined);
      logger.warn('cart.add.quantity_adjusted', {
        warningCode: quantityAdjustedWarning.code,
      });
    } else if (hasOutOfStockWarning) {
      toastCart.outOfStock();
      logger.warn('cart.add.out_of_stock', {
        warningCode: OUT_OF_STOCK_WARNING_CODE,
      });
    } else {
      // Only show success toast for clean adds
      // Count only parent items (lines without a parent field) for toast
      const totalQuantity = lines.reduce(
        (sum, line) => (line.parent ? sum : sum + (line.quantity ?? 1)),
        0,
      );
      toastCart.addSuccess(totalQuantity);
      logger.info('cart.add.succeeded', {
        lineCount: lines.length,
        totalQuantity,
      });
    }

    submittedCartRef.current = null;
    hadNoCartBeforeSubmitRef.current = false;
    onSuccessRef.current?.();
    void revalidator.revalidate();
  }, [
    fetcher.data?.cart,
    fetcher.data?.warnings,
    lines,
    revalidator,
    trackAddToCart,
  ]);

  const handleError = useCallback(() => {
    submittedCartRef.current = null;
    hadNoCartBeforeSubmitRef.current = false;
    toastCart.addError();
    logger.warn('cart.add.failed', {
      errors: fetcher.data?.errors?.length ?? 0,
    });
  }, [fetcher.data?.errors]);

  useFetcherTrackingWithErrors(fetcher, {
    onSuccess: handleSuccess,
    onError: handleError,
  });

  return (
    <>
      <input name="analytics" type="hidden" value={JSON.stringify(analytics)} />
      <button
        type="submit"
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
          }
        }}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(className)}
      >
        {isLoading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {isLoading ? loadingText : children}
      </button>
    </>
  );
}

export function AddToCartButton({
  analytics,
  children,
  className,
  disabled,
  lines,
  onClick,
  onSuccess,
  loadingText,
}: {
  analytics?: unknown;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  lines: Array<EnhancedCartLineInput>;
  onClick?: () => void;
  onSuccess?: () => void;
  loadingText?: string;
}) {
  const ensureSelectionComplete = useEnsureOrderSelection();
  const submitRef = useRef<(() => void) | null>(null);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const canSubmit = ensureSelectionComplete(
        onClick || (() => submitRef.current?.()),
      );
      logger.info('cart.add.attempted', {
        lineCount: lines.length,
        selectionComplete: canSubmit,
      });
      if (!canSubmit) {
        e.preventDefault();
      }
    },
    [ensureSelectionComplete, lines.length, onClick],
  );

  return (
    <div className="w-full max-w-none">
      <CartForm
        route="/cart"
        inputs={{lines}}
        action={CartForm.ACTIONS.LinesAdd}
      >
        {(fetcher: FetcherWithComponents<CartActionData>) => (
          <CartFormContent
            fetcher={fetcher}
            analytics={analytics}
            className={className}
            disabled={disabled}
            lines={lines}
            onClick={handleClick}
            onSuccess={onSuccess}
            loadingText={loadingText}
            submitRef={submitRef}
          >
            {children}
          </CartFormContent>
        )}
      </CartForm>
    </div>
  );
}
