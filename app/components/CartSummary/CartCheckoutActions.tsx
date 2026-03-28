import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartValidationError} from '~/lib/types/order';
import type {CheckoutFetcher} from './types';
import type {OptimisticCart} from '@shopify/hydrogen';
import {useEffect} from 'react';
import {useRevalidator} from 'react-router';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';
import {useOrderAttentionSafe} from '~/hooks/useOrderAttentionSafe';
import {useEnsureOrderSelection} from '~/hooks/useEnsureOrderSelection';
import {useAnalytics} from '~/hooks/useAnalytics';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {Button} from '../ui/button';
import {Loader2} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {logger} from '~/lib/utils/logger.client';

function getCheckoutButtonText(
  isPending: boolean,
  isLoading: boolean,
  hasValidationError: boolean,
  hasTotal: boolean,
  totalAmount: {amount?: string} | null | undefined,
): React.ReactNode {
  if (isPending) return 'Saving...';
  if (isLoading) return 'Processing...';
  if (hasValidationError) return 'Complete delivery details';
  if (hasTotal) {
    return (
      <div className="flex items-center gap-1.5">
        Checkout <span className="mx-1">•</span>{' '}
        <MoneyDisplay data={totalAmount} />
      </div>
    );
  }
  return 'Checkout →';
}

function CartCheckoutActions({
  checkoutUrl,
  cart,
  validationError,
  isMobile,
  checkoutFetcher,
  isDeliveryDateFull,
}: {
  checkoutUrl?: string;
  cart: OptimisticCart<CartApiQueryFragment | null>;
  validationError?: CartValidationError | null;
  isMobile: boolean;
  checkoutFetcher: CheckoutFetcher;
  isDeliveryDateFull?: boolean;
}) {
  const {isPending, selection} = useOrderContext();
  const revalidator = useRevalidator();
  const {startCascade, openDetailsModal} = useOrderSelectionUI();
  const {focusFirstInvalidCell} = useOrderAttentionSafe();
  const ensureSelectionComplete = useEnsureOrderSelection();
  const {trackBeginCheckout} = useAnalytics();

  // Selection errors can become stale during revalidation after a successful save.
  // Only suppress them while actively revalidating or saving; once revalidation
  // completes, trust the server-side validation to catch failed saves.
  const isRevalidating = revalidator.state === 'loading';
  const selectionErrorTypes = [
    'no_selection',
    'method_missing',
    'slot_missing',
    'incomplete_selection',
  ] as const;
  const isSelectionError = selectionErrorTypes.includes(
    validationError?.type as (typeof selectionErrorTypes)[number],
  );
  const hasValidationError =
    validationError && (!isSelectionError || (!isPending && !isRevalidating));
  const totalAmount = cart?.cost?.totalAmount;
  const hasTotal = Boolean(totalAmount?.amount);

  const isDisabled = isPending;
  const isLoading = checkoutFetcher.state !== 'idle';

  useEffect(() => {
    if (!checkoutUrl) return;
    if (checkoutFetcher.state === 'idle' && checkoutFetcher.data?.warnings) {
      const warningCount = checkoutFetcher.data.warnings.length;
      if (warningCount > 0) {
        logger.warn('checkout.warnings', {count: warningCount});
      }
    }
  }, [checkoutFetcher.data?.warnings, checkoutFetcher.state, checkoutUrl]);

  if (!checkoutUrl) return null;

  const submitCheckout = () => {
    if (isDisabled || isLoading) return;

    trackBeginCheckout(cart);

    logger.info('checkout.submit', {
      hasTotal,
      totalAmount: totalAmount?.amount ?? null,
    });

    const formData = new FormData();
    formData.append('action', 'update_attributes_and_checkout');
    formData.append('checkoutUrl', checkoutUrl);
    // Include selection in form data as fallback for cookie race conditions
    formData.append('selection', JSON.stringify(selection));

    void checkoutFetcher.submit(formData, {
      method: 'POST',
      action: '/cart',
    });
  };

  const handleCheckout = () => {
    if (isDisabled || isLoading) return;

    if (hasValidationError) {
      logger.warn('checkout.blocked.validation_error', {
        type: validationError?.type ?? null,
      });
      focusFirstInvalidCell();
      startCascade(() => {});
      return;
    }

    const hasSelection = ensureSelectionComplete();
    if (!hasSelection) {
      logger.warn('checkout.blocked.selection_incomplete');
      return;
    }

    submitCheckout();
  };

  // Show inline warning when delivery date is no longer available
  if (isDeliveryDateFull) {
    return (
      <div className="space-y-2 mt-1">
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
          <p className="text-sm text-amber-800">
            Delivery date no longer available
          </p>
          <button
            type="button"
            onClick={openDetailsModal}
            className="text-sm font-medium text-amber-900 underline underline-offset-2 hover:text-amber-700 mt-0.5"
          >
            Change delivery date
          </button>
        </div>
        <Button
          type="button"
          disabled
          size={isMobile ? 'default' : 'lg'}
          className="w-full font-semibold"
        >
          Checkout
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      onClick={handleCheckout}
      disabled={isDisabled || isLoading}
      size={isMobile ? 'default' : 'lg'}
      className={cn(
        'w-full font-semibold mt-1 tracking-tight',
        isMobile && 'h-10 text-sm',
      )}
    >
      {(isLoading || isPending) && (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      )}
      {getCheckoutButtonText(
        isPending,
        isLoading,
        Boolean(hasValidationError),
        hasTotal,
        totalAmount,
      )}
    </Button>
  );
}

export {CartCheckoutActions};
