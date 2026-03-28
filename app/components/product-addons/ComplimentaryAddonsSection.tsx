import {useState, useId} from 'react';
import {ChevronDown, Gift} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import type {ComplimentaryAddon} from './types';

interface ComplimentaryAddonsSectionProps {
  variants: ComplimentaryAddon[];
  defaultCollapsed?: boolean;
}

export function ComplimentaryAddonsSection({
  variants,
  defaultCollapsed = false,
}: ComplimentaryAddonsSectionProps) {
  const availableVariants = variants.filter((v) => v.availableForSale);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const contentId = useId();

  if (availableVariants.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-success/30 bg-success/5 shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
        aria-expanded={!isCollapsed}
        aria-controls={contentId}
      >
        <span className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-success" />
          <span className="text-sm font-semibold text-foreground">
            Included with your order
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
        <div className="divide-y divide-success/10 px-3 pb-1.5">
          {availableVariants.map((variant) => (
            <ComplimentaryItem key={variant.id} variant={variant} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ComplimentaryItem({variant}: {variant: ComplimentaryAddon}) {
  return (
    <div className="flex items-center justify-between gap-2 py-2">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="flex h-4 w-4 items-center justify-center rounded-sm border border-success/40 bg-success/20"
          aria-hidden="true"
        >
          <svg
            className="h-2.5 w-2.5 text-success"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </span>
        <p className="text-sm font-medium text-foreground leading-snug break-words">
          {variant.product.title}
        </p>
      </div>
      <span className="text-sm font-medium text-success shrink-0">FREE</span>
    </div>
  );
}
