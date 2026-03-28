import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  startTransition,
} from 'react';
import {useRevalidator} from 'react-router';
import {isOrderSelectionComplete} from '~/lib/utils/orderSelectionValidation';
import type {CartConflictLine, OrderSelection} from '~/lib/types/order';
import {ValidationError} from '~/lib/errors/ValidationError';
import {OrderSelectionConflictError} from '~/lib/errors/OrderSelectionConflictError';
import {toastOrder, toastSystem} from '~/lib/toast-messages';
import {logger} from '~/lib/utils/logger.client';
import {
  getNetworkErrorMessage,
  isTransientNetworkError,
} from '~/lib/utils/networkErrors';

interface OrderContextValue {
  selection: OrderSelection;
  updateSelection: (
    partial: Partial<OrderSelection>,
    options?: {force?: boolean},
  ) => Promise<void>;
  hasValidSelection: boolean;
  isPending: boolean;
  validationError: Record<string, string> | null;
  lastConflict: CartConflictLine[] | null;
  setLastConflict: (conflicts: CartConflictLine[] | null) => void;
}

interface OrderProviderProps {
  children: ReactNode;
  initialSelection?: OrderSelection | null;
}

const OrderContext = createContext<OrderContextValue | null>(null);

const createSelectionState = (
  value?: OrderSelection | null,
): OrderSelection => ({
  method: value?.method ?? null,
  date: value?.date ?? null,
  slot: value?.slot ?? null,
});

export function OrderProvider({
  children,
  initialSelection,
}: OrderProviderProps) {
  const revalidator = useRevalidator();
  const [selection, setSelection] = useState<OrderSelection>(() => {
    // Use initial selection from loader (server-parsed cookie)
    // Falls back to null state if not provided
    return createSelectionState(initialSelection);
  });
  const [isPending, setIsPending] = useState(false);
  const [validationError, setValidationError] = useState<Record<
    string,
    string
  > | null>(null);
  const [lastConflict, setLastConflictState] = useState<
    CartConflictLine[] | null
  >(null);
  const activeRequestIdRef = useRef(0);

  useEffect(() => {
    startTransition(() => {
      setSelection((current) => {
        const next = createSelectionState(initialSelection);
        if (
          current.method === next.method &&
          current.date === next.date &&
          current.slot === next.slot
        ) {
          return current;
        }
        return next;
      });
    });
  }, [initialSelection]);

  const updateSelection = async (
    partial: Partial<OrderSelection>,
    options?: {force?: boolean},
  ) => {
    const requestId = ++activeRequestIdRef.current;

    setIsPending(true);
    setValidationError(null);
    setLastConflictState(null);

    // Save previous selection for potential rollback scoped to this request
    const previousSelection = selection;
    const newSelection = {...selection, ...partial};

    logger.info('orderSelection.update.started', {
      method: newSelection.method,
      hasDate: Boolean(newSelection.date),
      hasSlot: Boolean(newSelection.slot),
      force: Boolean(options?.force),
    });

    // Auto-clear slot when method changes (unless a meaningful slot value is explicitly provided)
    const prevMethod = selection.method;
    const nextMethod = partial.method ?? prevMethod;
    const methodChanged = nextMethod !== prevMethod && nextMethod !== null;

    if (methodChanged && partial.slot == null) {
      newSelection.slot = null;
    }

    // Optimistic update
    setSelection(newSelection);

    try {
      const postSelection = () =>
        fetch('/api/order-selection', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            selection: newSelection,
            force: Boolean(options?.force),
          }),
          keepalive: true,
        });

      let response: Response;
      try {
        response = await postSelection();
      } catch (error) {
        if (
          isTransientNetworkError(error) &&
          activeRequestIdRef.current === requestId
        ) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          response = await postSelection();
        } else {
          throw error;
        }
      }

      switch (response.status) {
        case 422: {
          // Validation error: roll back optimistic update
          const body = (await response.json()) as {
            success: false;
            fieldErrors: Record<string, string>;
          };
          if (activeRequestIdRef.current === requestId) {
            setSelection(previousSelection);
            setValidationError(body.fieldErrors);
          }
          logger.warn('orderSelection.update.validation_error', {
            fields: Object.keys(body.fieldErrors ?? {}).length,
          });
          throw new ValidationError(body.fieldErrors);
        }
        case 409: {
          const body = (await response.json()) as {
            success: false;
            conflicts: CartConflictLine[];
            selection: OrderSelection;
          };
          if (activeRequestIdRef.current === requestId) {
            setSelection(previousSelection);
          }
          logger.warn('orderSelection.update.conflict', {
            conflicts: body.conflicts?.length ?? 0,
          });
          throw new OrderSelectionConflictError(body.conflicts, body.selection);
        }
        default:
          if (!response.ok) {
            // Network/server error: keep optimistic update, revalidate
            if (activeRequestIdRef.current === requestId) {
              void revalidator.revalidate();
            }
            logger.warn('orderSelection.update.failed', {
              status: response.status,
            });
            throw new Error('Failed to save selection');
          }
      }

      // Success: revalidate to sync server-driven state (cart validation, product availability)
      if (activeRequestIdRef.current === requestId) {
        void revalidator.revalidate();
      }
      logger.info('orderSelection.update.succeeded', {
        method: newSelection.method,
        hasDate: Boolean(newSelection.date),
        hasSlot: Boolean(newSelection.slot),
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        if (activeRequestIdRef.current === requestId) {
          toastOrder.validationError();
        }
      } else if (error instanceof OrderSelectionConflictError) {
        if (activeRequestIdRef.current === requestId) {
          setLastConflictState(error.conflicts);
        }
      } else {
        // Network error: revalidate to sync with server truth
        // (rollback could undo a successful concurrent update)
        if (activeRequestIdRef.current === requestId) {
          void revalidator.revalidate();
          toastSystem.networkError();
        }
        const context = {
          method: newSelection.method,
          hasDate: Boolean(newSelection.date),
          hasSlot: Boolean(newSelection.slot),
          errorMessage: getNetworkErrorMessage(error),
        };
        if (isTransientNetworkError(error)) {
          logger.warn('orderSelection.update.network_error', context);
        } else {
          logger.error('orderSelection.update.network_error', error, context);
        }
      }
      throw error;
    } finally {
      if (activeRequestIdRef.current === requestId) {
        setIsPending(false);
      }
    }
  };

  const hasValidSelection =
    !isPending && !validationError && isOrderSelectionComplete(selection);

  return (
    <OrderContext.Provider
      value={{
        selection,
        updateSelection,
        hasValidSelection,
        isPending,
        validationError,
        lastConflict,
        setLastConflict: setLastConflictState,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrderContext() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrderContext must be used within OrderProvider');
  }
  return context;
}
