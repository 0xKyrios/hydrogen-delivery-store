import {cn} from '~/lib/utils';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';
import {useOrderAttentionSafe} from '~/hooks/useOrderAttentionSafe';
import {getTimeSlotLabel} from '~/lib/constants/order';
import {formatOrderDate} from '~/lib/utils/dateValidation';

// Shared styles for order selection cells
const cellStyles =
  'w-1/2 flex flex-col justify-center gap-0.5 px-3 py-1.5 text-left ' +
  'transition-colors duration-150 hover:bg-amber-50 focus:bg-amber-50 ' +
  'active:bg-amber-100 focus:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-amber-500 focus-visible:ring-offset-1 cursor-pointer ' +
  'sm:gap-1 sm:px-4 sm:py-2 md:px-6 md:py-3';

export function OrderSelectionCells() {
  const {selection} = useOrderContext();
  const {openMethodModal, openDetailsModal} = useOrderSelectionUI();
  const {attention} = useOrderAttentionSafe();

  return (
    <div
      className="flex overflow-hidden rounded-none border border-border bg-background xl:rounded-xl md:min-w-[400px]"
      data-order-selectors
    >
      {/* Delivery Method Cell */}
      <button
        onClick={() => openMethodModal()}
        className={cn(
          cellStyles,
          'border-r border-border',
          attention === 'delivery' && 'ring-2 ring-amber-500',
        )}
        data-delivery-cell
      >
        <div className="text-[10px] font-semibold uppercase leading-tight tracking-[0.12em] text-muted-foreground sm:tracking-[0.14em] md:text-[11px] md:tracking-[0.18em]">
          <span className="xl:hidden whitespace-nowrap">Delivery Method</span>
          <span className="hidden xl:block">Delivery</span>
          <span className="hidden xl:block">Method</span>
        </div>
        <div className="truncate text-[13px] font-semibold leading-tight text-foreground sm:text-sm">
          {selection.method ? (
            <span className="capitalize">{selection.method}</span>
          ) : (
            'Select ›'
          )}
        </div>
      </button>

      {/* Date & Time Cell */}
      <button
        onClick={openDetailsModal}
        className={cn(
          cellStyles,
          attention === 'datetime' && 'ring-2 ring-amber-500',
        )}
        data-datetime-cell
      >
        <div className="text-[10px] font-semibold uppercase leading-tight tracking-[0.12em] text-muted-foreground sm:tracking-[0.14em] md:text-[11px] md:tracking-[0.18em]">
          <span className="xl:hidden whitespace-nowrap">Date &amp; Time</span>
          <span className="hidden xl:block">Date &amp;</span>
          <span className="hidden xl:block">Time</span>
        </div>
        <div className="truncate text-[13px] font-semibold leading-tight text-foreground sm:text-sm">
          {selection.date && selection.slot ? (
            <>
              {formatOrderDate(selection.date)} •{' '}
              {getTimeSlotLabel(selection.slot)}
            </>
          ) : (
            'Select ›'
          )}
        </div>
      </button>
    </div>
  );
}
