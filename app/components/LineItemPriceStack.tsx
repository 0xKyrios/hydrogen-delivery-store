import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {Tag} from '~/components/icons/lucide';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {type AggregatedDiscount} from '~/lib/types/discounts';
import {cn} from '~/lib/utils';
import {Badge} from '~/components/ui/badge';

const DISCOUNT_BADGE_CLASSNAME =
  'flex items-center gap-1 px-2 py-0.5 h-5 text-[10px] font-normal text-green-700 whitespace-nowrap bg-green-50/50 hover:bg-green-100/50 border border-green-200/50 rounded-sm tracking-normal max-w-full justify-end min-w-0';

export type LineItemPriceStackProps = {
  originalPrice: MoneyV2; // subtotalAmount (before discounts)
  finalPrice: MoneyV2; // totalAmount (after discounts)
  discounts: AggregatedDiscount[]; // from app/lib/types/discounts.ts
  isMobile: boolean;
  layout?: 'balanced' | 'vertical' | 'minimal';
};

export function LineItemPriceStack({
  originalPrice,
  finalPrice,
  discounts,
  isMobile,
  layout = 'balanced',
}: LineItemPriceStackProps) {
  const hasDiscount =
    discounts.length > 0 ||
    Number(originalPrice.amount) !== Number(finalPrice.amount);

  const priceSize = isMobile ? 'text-sm' : 'text-base';

  if (layout === 'balanced') {
    return (
      <div className="flex flex-col items-end gap-0.5">
        <div className="flex flex-col items-end text-right gap-0">
          {hasDiscount && (
            <span className="text-muted-foreground/70 line-through text-[10px] tabular-nums leading-tight">
              <MoneyDisplay data={originalPrice} />
            </span>
          )}
          <span
            className={cn(
              'font-semibold text-foreground tabular-nums leading-tight',
              priceSize,
            )}
          >
            <MoneyDisplay data={finalPrice} />
          </span>
        </div>

        <DiscountList discounts={discounts} layout="balanced" />
      </div>
    );
  }

  if (layout === 'minimal') {
    return (
      <div className="flex flex-col items-end">
        <span className={cn('font-medium', priceSize)}>
          <MoneyDisplay data={finalPrice} />
        </span>

        {hasDiscount && (
          <div className="flex flex-col items-end mt-0.5">
            <span className="text-muted-foreground line-through text-[11px]">
              <MoneyDisplay data={originalPrice} />
            </span>
            <DiscountList discounts={discounts} layout="minimal" />
          </div>
        )}
      </div>
    );
  }

  // Vertical layout (classic/explicit stack)
  return (
    <div className="flex flex-col items-end gap-0">
      {hasDiscount && (
        <span className="text-muted-foreground line-through text-xs">
          <MoneyDisplay data={originalPrice} />
        </span>
      )}

      <span className={cn('font-medium', priceSize)}>
        <MoneyDisplay data={finalPrice} />
      </span>

      <DiscountList discounts={discounts} layout="vertical" />
    </div>
  );
}

function DiscountList({
  discounts,
  layout,
}: {
  discounts: AggregatedDiscount[];
  layout: 'balanced' | 'vertical' | 'minimal';
}) {
  return discounts.map((discount) => {
    const key = `${discount.label}-${discount.type}`;
    const amount = (
      <>
        (-
        <MoneyDisplay data={discount.totalAmount} />)
      </>
    );

    if (layout === 'balanced') {
      return (
        <Badge key={key} variant="outline" className={DISCOUNT_BADGE_CLASSNAME}>
          <Tag className="h-2.5 w-2.5 shrink-0 text-green-700/70" />
          <span className="truncate min-w-0 max-w-[80px]">
            {discount.label}
          </span>
          <span className="font-mono text-green-700 shrink-0">{amount}</span>
        </Badge>
      );
    }

    if (layout === 'minimal') {
      return (
        <span
          key={key}
          className="text-[10px] text-success/80 font-medium mt-0.5"
        >
          {discount.label} {amount}
        </span>
      );
    }

    return (
      <span
        key={key}
        className="flex items-center justify-end gap-1 text-[11px] text-success font-medium"
      >
        <Tag className="h-3 w-3 shrink-0" />
        <span>{discount.label}</span>
        <span>{amount}</span>
      </span>
    );
  });
}
