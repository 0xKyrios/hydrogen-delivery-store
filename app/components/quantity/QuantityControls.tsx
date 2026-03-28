import {cn} from '~/lib/utils';

interface QuantityControlsProps {
  value: number;
  decrementControl: React.ReactNode;
  incrementControl: React.ReactNode;
  valueClassName?: string;
  className?: string;
  valueAriaLabel?: string;
  editableValue?: React.ReactNode;
}

export function QuantityControls({
  value,
  decrementControl,
  incrementControl,
  valueClassName,
  className,
  valueAriaLabel,
  editableValue,
}: QuantityControlsProps) {
  return (
    <div className={cn('flex items-center gap-0', className)}>
      {decrementControl}
      {editableValue ?? (
        <span
          className={cn('text-center font-medium tabular-nums', valueClassName)}
          aria-live="polite"
          aria-atomic="true"
          aria-label={valueAriaLabel}
        >
          {value}
        </span>
      )}
      {incrementControl}
    </div>
  );
}
