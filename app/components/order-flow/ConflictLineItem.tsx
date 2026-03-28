import {badgeVariants} from '~/components/ui/badge';
import {cn} from '~/lib/utils';

interface ConflictLineItemProps {
  conflict: ConflictLineItemData;
}

export interface ConflictLineItemData {
  id: string;
  title: string;
  variantTitle?: string;
  quantity: number;
}

/**
 * Displays a cart conflict line item in the delivery details conflict dialog.
 * Shows product title with optional variant badge and quantity badge.
 */
export function ConflictLineItem({conflict}: ConflictLineItemProps) {
  const variantBadgeClassName = cn(
    badgeVariants({variant: 'default'}),
    'font-normal text-[10px] px-1.5 py-0',
  );

  return (
    <div className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-1">
        <h3 className="min-w-0 wrap-break-word text-sm font-semibold text-foreground">
          {conflict.title}
        </h3>
        {conflict.variantTitle ? (
          <span className={cn(variantBadgeClassName, 'mt-1 inline-flex w-fit')}>
            {conflict.variantTitle}
          </span>
        ) : null}
      </div>
      <span className="shrink-0 text-xs font-semibold text-muted-foreground">
        x{conflict.quantity}
      </span>
    </div>
  );
}
