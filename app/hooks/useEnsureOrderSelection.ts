import {useCallback} from 'react';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';
import {useOrderAttentionSafe} from '~/hooks/useOrderAttentionSafe';
import {useContextSafe} from '~/lib/utils/useContextSafe';

const ORDER_SELECTION_UI_FALLBACK = {
  openMethodModal: () => {},
  openDetailsModal: () => {},
  closeModals: () => {},
  startCascade: () => {},
} as const;

function useOrderSelectionUISafe() {
  return useContextSafe(useOrderSelectionUI, ORDER_SELECTION_UI_FALLBACK);
}

type EnsureSelectionOptions = {
  onCancel?: () => void;
};

/**
 * Hook to ensure order selection is complete before executing an action
 */
export function useEnsureOrderSelection({
  onCancel,
}: EnsureSelectionOptions = {}) {
  const {hasValidSelection} = useOrderContext();
  const {startCascade} = useOrderSelectionUISafe();
  const {focusFirstInvalidCell} = useOrderAttentionSafe();

  const ensureSelectionComplete = useCallback(
    (action?: () => void) => {
      if (hasValidSelection) {
        action?.();
        return true;
      }

      focusFirstInvalidCell();
      startCascade(action || (() => {}));
      onCancel?.();
      return false;
    },
    [hasValidSelection, startCascade, focusFirstInvalidCell, onCancel],
  );

  return ensureSelectionComplete;
}
