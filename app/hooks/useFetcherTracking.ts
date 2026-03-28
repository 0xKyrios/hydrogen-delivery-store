import {useRef, useEffect} from 'react';
import type {FetcherWithComponents} from 'react-router';

interface UseFetcherTrackingOptions {
  /**
   * Track when fetcher transitions from idle → submitting
   * Useful for tracking optimistic operations
   */
  trackOnSubmitting?: boolean;

  /**
   * Track when fetcher transitions from submitting → idle (success)
   * Most common pattern for tracking server confirmations
   */
  trackOnSuccess?: boolean;

  /**
   * Track when fetcher transitions from submitting → idle (error)
   * Useful for showing error feedback to users
   */
  trackOnError?: boolean;

  /**
   * Prevent duplicate tracking using a tracking key
   * If the same key is seen twice, callback won't fire
   */
  preventDuplicates?: boolean;

  /**
   * Unique identifier for this tracking operation
   * Used with preventDuplicates to detect repeated calls
   */
  trackingKey?: string;
}

interface UseFetcherTrackingWithErrorsOptions {
  onSuccess: () => void;
  onError: () => void;
  successOptions?: UseFetcherTrackingOptions;
  errorOptions?: UseFetcherTrackingOptions;
}

/**
 * Hook to track fetcher state transitions for analytics
 *
 * Common use cases:
 * - Track when cart operations complete (add/remove/update)
 * - Track when forms submit successfully
 * - Prevent duplicate tracking on re-renders
 *
 * @example
 * ```tsx
 * useFetcherTracking(fetcher, () => {
 *   trackAddToCart(items, value, currency);
 * }, {
 *   trackOnSuccess: true,
 *   preventDuplicates: true,
 *   trackingKey: `${lineId}-${quantity}`,
 * });
 * ```
 */
export function useFetcherTracking(
  fetcher: FetcherWithComponents<any>,
  onTrack: () => void,
  options: UseFetcherTrackingOptions = {},
): void {
  const {
    trackOnSubmitting = false,
    trackOnSuccess = true,
    trackOnError = false,
    preventDuplicates = false,
    trackingKey,
  } = options;

  const prevStateRef = useRef<string>('idle');
  const trackedKeyRef = useRef<string | null>(null);
  const onTrackRef = useRef(onTrack);

  // Keep ref updated with latest callback
  onTrackRef.current = onTrack;

  useEffect(() => {
    const prevState = prevStateRef.current;
    const currentState = fetcher.state;
    const hasErrors = Boolean(fetcher.data?.errors?.length);

    const transitionedToIdle = currentState === 'idle' && prevState !== 'idle';
    const startedSubmitting =
      currentState === 'submitting' && prevState === 'idle';

    const isSubmitting = trackOnSubmitting && startedSubmitting;
    const isSuccess = trackOnSuccess && transitionedToIdle && !hasErrors;
    const isError = trackOnError && transitionedToIdle && hasErrors;

    const shouldTrack = isSubmitting || isSuccess || isError;

    if (shouldTrack) {
      // Skip if we've already tracked this key
      if (
        preventDuplicates &&
        trackingKey &&
        trackedKeyRef.current === trackingKey
      ) {
        prevStateRef.current = currentState;
        return;
      }

      if (preventDuplicates && trackingKey) {
        trackedKeyRef.current = trackingKey;
      }

      onTrackRef.current();
    }

    // Reset duplicate guard when returning to idle
    if (transitionedToIdle) {
      trackedKeyRef.current = null;
    }

    prevStateRef.current = currentState;
  }, [
    fetcher.state,
    fetcher.data?.errors,
    trackOnSubmitting,
    trackOnSuccess,
    trackOnError,
    preventDuplicates,
    trackingKey,
  ]);
}

export function useFetcherTrackingWithErrors(
  fetcher: FetcherWithComponents<any>,
  {
    onSuccess,
    onError,
    successOptions,
    errorOptions,
  }: UseFetcherTrackingWithErrorsOptions,
): void {
  useFetcherTracking(fetcher, onSuccess, {
    trackOnSuccess: true,
    ...successOptions,
  });

  useFetcherTracking(fetcher, onError, {
    trackOnError: true,
    trackOnSuccess: false,
    ...errorOptions,
  });
}
