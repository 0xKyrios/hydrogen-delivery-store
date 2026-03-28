import {useState, useId} from 'react';
import {ChevronDown, Plus} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {AddOnItem} from './AddOnItem';
import type {AddOnsSectionProps} from './types';

export function AddOnsSection({
  variants,
  quantities,
  onQuantityChange,
  defaultCollapsed = false,
}: AddOnsSectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const contentId = useId();

  if (variants.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border/50 bg-muted/10 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
        aria-expanded={!isCollapsed}
        aria-controls={contentId}
      >
        <span className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">
            Add extras
          </span>
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform duration-200',
            !isCollapsed && 'rotate-180',
          )}
        />
      </button>

      <div
        id={contentId}
        className={cn(
          'overflow-hidden transition-all duration-200',
          isCollapsed ? 'max-h-0' : 'max-h-[400px]',
        )}
      >
        <div className="divide-y divide-border/20 px-3 pb-1.5">
          {variants.map((variant) => (
            <AddOnItem
              key={variant.id}
              variant={variant}
              quantity={quantities.get(variant.id) ?? 0}
              onQuantityChange={(qty) => onQuantityChange(variant.id, qty)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
