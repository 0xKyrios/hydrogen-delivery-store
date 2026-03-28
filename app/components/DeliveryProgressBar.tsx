import {
  type DeliveryTiersConfig,
  DEFAULT_DELIVERY_TIERS,
} from '~/lib/types/delivery';
import {useDeliveryProgress} from '~/hooks/useDeliveryProgress';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {BadgePercent, PartyPopper, Truck} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';

interface DeliveryProgressBarProps {
  subtotal: number;
  currencyCode?: string;
  config?: DeliveryTiersConfig | null;
  className?: string;
  hasShippingDiscount?: boolean;
}

type DeliveryState = {
  icon: typeof PartyPopper | typeof BadgePercent | typeof Truck;
  message: string;
  amount?: number;
  isComplete: boolean;
};

function getDeliveryState(
  isFreeDelivery: boolean,
  isSmallOrder: boolean,
  amountToNextTier: number,
  amountToFreeDelivery: number,
): DeliveryState {
  if (isFreeDelivery) {
    return {
      icon: PartyPopper,
      message: "You've unlocked free delivery.",
      isComplete: true,
    };
  }

  if (isSmallOrder) {
    return {
      icon: BadgePercent,
      message: 'more to remove small order fee',
      amount: amountToNextTier,
      isComplete: false,
    };
  }

  return {
    icon: Truck,
    message: 'more to get free delivery',
    amount: amountToFreeDelivery,
    isComplete: false,
  };
}

function calculateProgress(
  subtotal: number,
  progressThreshold: number,
): number {
  if (progressThreshold <= 0) return 100;
  return Math.min(100, (subtotal / progressThreshold) * 100);
}

export function DeliveryProgressBar({
  subtotal,
  currencyCode = 'SGD',
  config,
  className,
  hasShippingDiscount = false,
}: DeliveryProgressBarProps) {
  const {
    isFreeDelivery,
    amountToNextTier,
    amountToFreeDelivery,
    currentTier,
    nextTier,
    freeThreshold,
  } = useDeliveryProgress(subtotal, config ?? DEFAULT_DELIVERY_TIERS);

  const isSmallOrder = currentTier.label.includes('Small order fee');
  // Treat shipping discount codes the same as reaching free delivery threshold
  const effectiveFreeDelivery = isFreeDelivery || hasShippingDiscount;

  const state = getDeliveryState(
    effectiveFreeDelivery,
    isSmallOrder,
    amountToNextTier,
    amountToFreeDelivery,
  );

  const progressThreshold = nextTier?.min ?? freeThreshold;
  const progressPercent = effectiveFreeDelivery
    ? 100
    : calculateProgress(subtotal, progressThreshold);

  const Icon = state.icon;
  const statusColorClass = state.isComplete
    ? 'text-success'
    : 'text-foreground';

  return (
    <div className={cn('space-y-2 px-1', className)}>
      <div className="space-y-0">
        <div
          className={cn(
            'flex items-center gap-1.5 text-[12px] font-medium leading-snug sm:gap-2 sm:text-[13px]',
            statusColorClass,
          )}
        >
          <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
          <span>
            {state.amount !== undefined && (
              <>
                <MoneyDisplay
                  data={{
                    amount: state.amount.toString(),
                    currencyCode: currencyCode as CurrencyCode,
                  }}
                />{' '}
              </>
            )}
            {state.message}
          </span>
        </div>

        {!state.isComplete && (
          <div className="pl-5 text-[11px] text-muted-foreground sm:pl-6">
            Delivery fee shown at checkout
          </div>
        )}
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-muted/30 sm:h-2.5">
        <div
          className="h-full rounded-full bg-success transition-all duration-500 ease-out"
          style={{width: `${progressPercent}%`}}
        />
      </div>
    </div>
  );
}
