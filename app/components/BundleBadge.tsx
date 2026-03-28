import {cn} from '~/lib/utils';

interface BundleBadgeProps {
  className?: string;
  variant?: 'default' | 'compact';
}

/**
 * A badge displayed on bundle product listings (Shopify Bundles app).
 * Positioned absolutely, typically top-right of product images.
 */
export function BundleBadge({
  className,
  variant = 'default',
}: BundleBadgeProps) {
  return (
    <div
      className={cn(
        'absolute font-semibold uppercase tracking-wide',
        'bg-emerald-600 text-white',
        variant === 'compact'
          ? 'px-1.5 py-0.5 text-[9px] rounded'
          : 'px-2.5 py-1 text-[11px] rounded-md',
        'top-2 right-2',
        className,
      )}
    >
      Bundle
    </div>
  );
}
