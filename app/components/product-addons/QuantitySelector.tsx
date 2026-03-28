import {Button} from '~/components/ui/button';
import {Minus, Plus} from '~/components/icons/lucide';
import {ADDON_QUANTITY_MAX} from './constants';
import {QuantityControls} from '~/components/quantity/QuantityControls';
import {QUANTITY_BUTTON_CLASSNAME} from '~/components/quantity/quantityStyles';
import type {QuantitySelectorProps} from './types';

export function QuantitySelector({
  value,
  onChange,
  min = 0,
  max = ADDON_QUANTITY_MAX,
  disabled = false,
}: QuantitySelectorProps) {
  const canDecrement = value > min && !disabled;
  const canIncrement = value < max && !disabled;

  return (
    <QuantityControls
      value={value}
      valueClassName="min-w-[1.5rem] text-sm"
      decrementControl={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(value - 1)}
          disabled={!canDecrement}
          aria-label="Decrease quantity"
          className={QUANTITY_BUTTON_CLASSNAME}
        >
          <Minus className="h-3 w-3" />
        </Button>
      }
      incrementControl={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(value + 1)}
          disabled={!canIncrement}
          aria-label="Increase quantity"
          className={QUANTITY_BUTTON_CLASSNAME}
        >
          <Plus className="h-3 w-3" />
        </Button>
      }
    />
  );
}
