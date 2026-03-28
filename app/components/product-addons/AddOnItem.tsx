import {QuantitySelector} from './QuantitySelector';
import {cn} from '~/lib/utils';
import type {AddOnItemProps} from './types';
import {MoneyDisplay} from '~/components/MoneyDisplay';

export function AddOnItem({
  variant,
  quantity,
  onQuantityChange,
  maxQuantity = 5,
}: AddOnItemProps) {
  const isUnavailable = !variant.availableForSale;
  const displayTitle = variant.product.title;

  return (
    <div
      className={cn(
        'flex flex-col gap-0.5 py-1.5',
        isUnavailable && 'opacity-50',
      )}
    >
      {/* Row 1: Title */}
      <p className="text-sm font-medium text-foreground leading-snug">
        {displayTitle}
      </p>

      {/* Row 2: Price + Controls */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          <MoneyDisplay data={variant.price} prefix="+" />
        </span>
        {isUnavailable ? (
          <span className="rounded-full border border-border/60 bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            Sold out
          </span>
        ) : (
          <QuantitySelector
            value={quantity}
            onChange={onQuantityChange}
            min={0}
            max={maxQuantity}
            disabled={isUnavailable}
          />
        )}
      </div>
    </div>
  );
}
