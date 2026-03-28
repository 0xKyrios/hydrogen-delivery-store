import {useEffect, useState} from 'react';
import {useRevalidator, type FetcherWithComponents} from 'react-router';
import {toastCart} from '~/lib/toast-messages';
import {
  hasSoldOutWarning,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';
import {logger} from '~/lib/utils/logger.client';

interface CartActionData {
  cart?: any;
  errors?: Array<{message: string}> | null;
  warnings?: CartWarningInput[] | null;
}

type TrackingSource = 'button' | 'inline';

interface UseInlineSourceTrackingOptions {
  fetcher: FetcherWithComponents<CartActionData>;
  inlineSourceInputName: string;
}

/**
 * Tracks whether a fetcher submission originated from an inline source
 * (e.g., typing in a quantity input vs clicking a button).
 *
 * Returns true when the submission came from the inline source and
 * automatically resets after the fetcher returns to idle.
 */
export function useInlineSourceTracking({
  fetcher,
  inlineSourceInputName,
}: UseInlineSourceTrackingOptions): boolean {
  const [isInlineSource, setIsInlineSource] = useState(false);

  useEffect(() => {
    if (fetcher.state !== 'idle') {
      setIsInlineSource(fetcher.formData?.get(inlineSourceInputName) === '1');
      return;
    }

    if (!isInlineSource) return;

    const frame = requestAnimationFrame(() => {
      setIsInlineSource(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [fetcher.formData, fetcher.state, isInlineSource, inlineSourceInputName]);

  return isInlineSource;
}

interface UseCartFetcherEffectsOptions {
  fetcher: FetcherWithComponents<CartActionData>;
  trackingSource: TrackingSource;
  isInlineSource: boolean;
  lineId: string;
  /** Optional variant info for logging (e.g., 'overlay' | 'inline') */
  variant?: string;
  /** Optional quantity delta for update logging */
  getQuantityDelta?: () => number;
}

/**
 * Consolidated hook for cart fetcher side effects:
 * - Error revalidation (revalidates cart when server reports errors)
 * - Sold-out warning toasts
 * - Submit logging
 *
 * This hook centralizes the common effect patterns used across
 * CartLineRemoveFormContent, CartLineUpdateButtonContent, and CartEditableQuantityInput.
 */
export function useCartFetcherEffects({
  fetcher,
  trackingSource,
  isInlineSource,
  lineId,
  variant,
  getQuantityDelta,
}: UseCartFetcherEffectsOptions): void {
  const revalidator = useRevalidator();

  const shouldTrack =
    trackingSource === 'inline' ? isInlineSource : !isInlineSource;

  // Error revalidation - sync cart state when server reports errors
  useEffect(() => {
    if (
      shouldTrack &&
      fetcher.state === 'idle' &&
      fetcher.data?.errors?.length
    ) {
      void revalidator.revalidate();
    }
  }, [fetcher.state, fetcher.data, revalidator, shouldTrack]);

  // Sold-out warning toast
  useEffect(() => {
    if (
      shouldTrack &&
      fetcher.state === 'idle' &&
      hasSoldOutWarning(fetcher.data?.warnings)
    ) {
      toastCart.outOfStock();
    }
  }, [fetcher.state, fetcher.data, shouldTrack]);

  // Submit logging
  useEffect(() => {
    if (shouldTrack && fetcher.state === 'submitting') {
      const logData: Record<string, unknown> = {lineId};

      if (variant !== undefined) {
        logData.variant = variant;
      }

      if (getQuantityDelta) {
        logData.quantityDelta = getQuantityDelta();
      }

      // Determine action type based on whether quantityDelta is provided
      const actionType = getQuantityDelta ? 'update' : 'remove';

      logger.info(`cart.${actionType}.attempted`, logData);
    }
  }, [fetcher.state, lineId, shouldTrack, variant, getQuantityDelta]);
}
