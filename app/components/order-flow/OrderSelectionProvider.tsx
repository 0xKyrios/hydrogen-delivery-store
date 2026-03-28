import {useCallback, useRef, useState, type ReactNode} from 'react';
import {useRouteLoaderData} from 'react-router';
import {DeliveryMethodModal} from '~/components/order-flow/DeliveryMethodModal';
import {DeliveryDetailsModal} from '~/components/order-flow/DeliveryDetailsModal';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {
  OrderSelectionUIContext,
  type OrderSelectionUIContextValue,
} from '~/lib/contexts/OrderSelectionUIContext';
import type {RootLoader} from '~/root';
import type {DateOverride} from '~/lib/utils/dateValidation';
import type {FulfillmentMethod, TimeSlotId} from '~/lib/types/order';

/**
 * Wrapper component that injects availability overrides from root loader
 */
function DeliveryDetailsModalWithOverrides(
  props: Omit<
    React.ComponentProps<typeof DeliveryDetailsModal>,
    'availabilityOverrides'
  >,
) {
  const rootData = useRouteLoaderData<RootLoader>('root');
  const overrides: DateOverride[] = (rootData?.availabilityOverrides ?? []).map(
    (o) => ({
      date: o.date,
      type: o.type,
      targetTags: o.targetTags,
    }),
  );

  return <DeliveryDetailsModal {...props} availabilityOverrides={overrides} />;
}

export function OrderSelectionUIProvider({children}: {children: ReactNode}) {
  const {dialogs, ...controls} = useOrderSelectionDialogs();

  return (
    <OrderSelectionUIContext.Provider value={controls}>
      {children}
      {dialogs}
    </OrderSelectionUIContext.Provider>
  );
}

type CascadeStep = 'method' | 'details' | null;

function useOrderSelectionDialogs(): OrderSelectionUIContextValue & {
  dialogs: React.ReactNode;
} {
  const {selection, updateSelection, isPending} = useOrderContext();
  const [methodModalOpen, setMethodModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [preferredMethod, setPreferredMethod] =
    useState<FulfillmentMethod | null>(null);
  const [cascadeStep, setCascadeStep] = useState<CascadeStep>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const openMethodModal = useCallback((preferred?: FulfillmentMethod) => {
    setPreferredMethod(preferred ?? null);
    pendingActionRef.current = null;
    setCascadeStep('method');
    setMethodModalOpen(true);
  }, []);

  const startCascade = useCallback(
    (action: () => void) => {
      if (isPending) return;

      pendingActionRef.current = action;
      const nextStep: CascadeStep = selection.method ? 'details' : 'method';
      setCascadeStep(nextStep);

      if (nextStep === 'method') {
        setDetailsModalOpen(false);
        setMethodModalOpen(true);
      } else {
        setMethodModalOpen(false);
        setDetailsModalOpen(true);
      }
    },
    [isPending, selection.method],
  );

  const openDetailsModal = useCallback(() => {
    if (!selection.method) {
      startCascade(() => {});
    } else {
      setDetailsModalOpen(true);
    }
  }, [selection.method, startCascade]);

  const closeModals = useCallback(() => {
    setMethodModalOpen(false);
    setDetailsModalOpen(false);
    setPreferredMethod(null);
  }, []);

  const resetCascade = useCallback(() => {
    setCascadeStep(null);
    pendingActionRef.current = null;
  }, []);

  const runPendingAction = useCallback(() => {
    const action = pendingActionRef.current;
    resetCascade();
    action?.();
  }, [resetCascade]);

  const handleMethodCompleted = useCallback(() => {
    setCascadeStep('details');
    setDetailsModalOpen(true);
  }, []);

  const handleDetailsCompleted = useCallback(() => {
    runPendingAction();
  }, [runPendingAction]);

  const handleMethodModalOpenChange = useCallback((open: boolean) => {
    setMethodModalOpen(open);
    if (!open) setPreferredMethod(null);
  }, []);

  const handleDetailsModalOpenChange = useCallback(
    (open: boolean) => {
      if (open && !selection.method) {
        // Guard: trying to open details modal without a method
        // Use cascade behavior to open method modal first
        startCascade(() => {
          // After method selected, details will open automatically via cascade
        });
        return;
      }

      // Normal open/close behavior when method exists or closing
      setDetailsModalOpen(open);
    },
    [selection.method, startCascade],
  );

  const dialogs = (
    <>
      <DeliveryMethodModal
        open={methodModalOpen}
        onOpenChange={handleMethodModalOpenChange}
        currentMethod={selection.method}
        preferredMethod={preferredMethod}
        onSave={updateSelection}
        onCompleted={cascadeStep ? handleMethodCompleted : undefined}
      />
      <DeliveryDetailsModalWithOverrides
        open={detailsModalOpen}
        onOpenChange={handleDetailsModalOpenChange}
        method={selection.method}
        currentDate={selection.date}
        currentSlot={selection.slot}
        onSave={(data, options) =>
          updateSelection(
            {date: data.date, slot: data.slot as TimeSlotId},
            options,
          )
        }
        onCompleted={cascadeStep ? handleDetailsCompleted : undefined}
      />
    </>
  );

  return {
    openMethodModal,
    openDetailsModal,
    closeModals,
    startCascade,
    dialogs,
  };
}
