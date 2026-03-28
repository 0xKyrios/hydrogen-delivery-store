import {createContext, useContext} from 'react';
import type {FulfillmentMethod} from '~/lib/types/order';

export interface OrderSelectionUIContextValue {
  openMethodModal: (preferredMethod?: FulfillmentMethod) => void;
  openDetailsModal: () => void;
  closeModals: () => void;
  startCascade: (action: () => void) => void;
}

export const OrderSelectionUIContext = createContext<
  OrderSelectionUIContextValue | undefined
>(undefined);

export function useOrderSelectionUI() {
  const context = useContext(OrderSelectionUIContext);
  if (!context) {
    throw new Error(
      'useOrderSelectionUI must be used within OrderSelectionUIProvider',
    );
  }
  return context;
}
