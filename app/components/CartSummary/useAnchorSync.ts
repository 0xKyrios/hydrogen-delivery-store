import {useRef, useEffect, startTransition} from 'react';
import {useLocation} from 'react-router';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {OrderSelectionConflictError} from '~/lib/errors/OrderSelectionConflictError';
import {ValidationError} from '~/lib/errors/ValidationError';
import {isTransientNetworkError} from '~/lib/utils/networkErrors';
import {logger} from '~/lib/utils/logger.client';
import type {CartValidationError} from '~/lib/types/order';
import type {CartLayout} from '~/components/CartMain';

interface UseAnchorSyncOptions {
  layout: CartLayout;
  validationError?: CartValidationError | null;
}

/**
 * Hook to synchronize anchor line when validation indicates it's missing.
 * Prevents duplicate syncs by tracking the current selection key.
 */
export function useAnchorSync(options: UseAnchorSyncOptions): void {
  const {layout, validationError} = options;
  const {selection, updateSelection, isPending} = useOrderContext();
  const anchorSyncRef = useRef<string | null>(null);
  const location = useLocation();
  const isCartPage = location.pathname === '/cart';

  useEffect(() => {
    const canSync =
      validationError?.type === 'anchor_missing' &&
      !isPending &&
      selection?.method &&
      selection?.date &&
      selection?.slot;

    if (!canSync) {
      anchorSyncRef.current = null;
      return;
    }

    const selectionKey = `${selection.method}|${selection.date}|${selection.slot}`;
    if (anchorSyncRef.current === selectionKey) return;

    anchorSyncRef.current = selectionKey;

    if (layout === 'aside' && isCartPage) return;

    startTransition(() => {
      updateSelection({
        method: selection.method,
        date: selection.date,
        slot: selection.slot,
      }).catch((error) => {
        // Conflicts are user-initiated cancellations, not errors
        if (error instanceof OrderSelectionConflictError) return;

        // Validation and transient network errors are expected during navigation
        if (
          error instanceof ValidationError ||
          isTransientNetworkError(error)
        ) {
          logger.warn('orderSelection.anchor_sync.failed', {
            errorMessage: error instanceof Error ? error.message : 'unknown',
          });
          return;
        }

        // Unexpected errors
        logger.error('orderSelection.anchor_sync.failed', error);
      });
    });
  }, [
    isPending,
    selection?.date,
    selection?.method,
    selection?.slot,
    updateSelection,
    validationError?.type,
    layout,
    isCartPage,
  ]);
}
