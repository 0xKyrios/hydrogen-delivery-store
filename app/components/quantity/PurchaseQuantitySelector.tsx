import {Minus, Plus} from '~/components/icons/lucide';
import {Button} from '~/components/ui/button';
import {cn} from '~/lib/utils';
import {QuantityControls} from './QuantityControls';
import {QUANTITY_BUTTON_CLASSNAME} from './quantityStyles';

const PURCHASE_QUANTITY_MAX = 99;

export type PurchaseQuantitySelectorProps = {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string | null;
  className?: string;
  size?: 'default' | 'lg';
};

export function PurchaseQuantitySelector({
  value,
  onChange,
  min = 1,
  max = PURCHASE_QUANTITY_MAX,
  disabled = false,
  label = 'Qty',
  className,
  size = 'default',
}: PurchaseQuantitySelectorProps) {
  const canDecrement = value > min && !disabled;
  const canIncrement = value < max && !disabled;

  const height = size === 'lg' ? 'h-12' : 'h-11';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {label && (
        <span className="text-xs font-semibold text-foreground/70">
          {label}
        </span>
      )}
      <div
        className={cn(
          'flex items-center rounded-lg border border-border/40 bg-muted/20 px-1 shrink-0',
          height,
        )}
      >
        <QuantityControls
          value={value}
          className="w-full justify-between"
          valueClassName="min-w-[2rem] text-base font-semibold text-foreground tabular-nums"
          valueAriaLabel={`Quantity: ${value}`}
          decrementControl={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onChange(value - 1)}
              disabled={!canDecrement}
              aria-label="Decrease quantity"
              className={QUANTITY_BUTTON_CLASSNAME}
            >
              <Minus className="h-4 w-4" />
            </Button>
          }
          incrementControl={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onChange(value + 1)}
              disabled={!canIncrement}
              aria-label="Increase quantity"
              className={QUANTITY_BUTTON_CLASSNAME}
            >
              <Plus className="h-4 w-4" />
            </Button>
          }
        />
      </div>
    </div>
  );
}
