import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import {ATTENTION_DURATION_MS} from '~/lib/constants/timing';

type AttentionCell = 'delivery' | 'datetime' | null;

interface OrderAttentionContextValue {
  attention: AttentionCell;
  focusCell: (cell: 'delivery' | 'datetime') => void;
  clearAttention: () => void;
  focusFirstInvalidCell: () => void;
}

const OrderAttentionContext = createContext<
  OrderAttentionContextValue | undefined
>(undefined);

interface OrderAttentionProviderProps {
  children: ReactNode;
}

export function OrderAttentionProvider({
  children,
}: OrderAttentionProviderProps) {
  const [attention, setAttention] = useState<AttentionCell>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const focusCell = (cell: 'delivery' | 'datetime') => {
    setAttention(cell);

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Auto-clear after attention duration
    timeoutRef.current = setTimeout(() => {
      setAttention(null);
      timeoutRef.current = null;
    }, ATTENTION_DURATION_MS);
  };

  const clearAttention = () => {
    setAttention(null);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const focusFirstInvalidCell = () => {
    // Guard against SSR - document is not available on server
    if (typeof document === 'undefined') {
      return;
    }

    // Check if active element is outside the order selectors
    const activeElement = document.activeElement;
    const orderSelectors = document.querySelector('[data-order-selectors]');

    if (orderSelectors && !orderSelectors.contains(activeElement)) {
      // Focus delivery cell first, then datetime if needed
      const deliveryButton = document.querySelector(
        '[data-delivery-cell]',
      ) as HTMLButtonElement;
      if (deliveryButton) {
        deliveryButton.focus();
        focusCell('delivery');
        return;
      }

      const datetimeButton = document.querySelector(
        '[data-datetime-cell]',
      ) as HTMLButtonElement;
      if (datetimeButton) {
        datetimeButton.focus();
        focusCell('datetime');
      }
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <OrderAttentionContext.Provider
      value={{
        attention,
        focusCell,
        clearAttention,
        focusFirstInvalidCell,
      }}
    >
      {children}
    </OrderAttentionContext.Provider>
  );
}

export function useOrderAttention() {
  const context = useContext(OrderAttentionContext);
  if (!context) {
    throw new Error(
      'useOrderAttention must be used within OrderAttentionProvider',
    );
  }
  return context;
}
