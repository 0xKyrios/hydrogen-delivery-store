import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {MoneyDisplay} from '~/components/MoneyDisplay';

export function DeliveryCostDisplay({
  discountedCost,
  originalCost,
  hasDiscount,
}: {
  discountedCost: MoneyV2 | null;
  originalCost: MoneyV2;
  hasDiscount: boolean;
}) {
  if (!discountedCost) return '-';

  const isFree = parseFloat(discountedCost.amount) === 0;

  if (!isFree) {
    return <MoneyDisplay data={discountedCost} />;
  }

  if (hasDiscount) {
    return (
      <span className="flex items-center gap-1.5">
        <span className="text-muted-foreground line-through">
          <MoneyDisplay data={originalCost} />
        </span>
        <span className="text-success">FREE</span>
      </span>
    );
  }

  return <span className="text-success">FREE</span>;
}
