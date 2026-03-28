import {MoneyDisplay} from '~/components/MoneyDisplay';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {cn} from '~/lib/utils';

type ProductPriceVariant = 'default' | 'product';

export function ProductPrice({
  price,
  compareAtPrice,
  tone = 'default',
  className,
}: {
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  tone?: ProductPriceVariant;
  className?: string;
}) {
  if (!price && !compareAtPrice) return null;

  const isSale = Boolean(
    price?.amount &&
    compareAtPrice?.amount &&
    price.amount !== compareAtPrice.amount,
  );

  const containerClasses = cn(
    'flex flex-col gap-2 text-foreground',
    tone === 'product' ? 'text-3xl font-semibold' : 'text-sm font-medium',
    className,
  );

  const priceRowClasses = cn(
    'flex items-baseline gap-3',
    tone === 'product'
      ? 'text-xl sm:text-3xl font-semibold tracking-tight'
      : 'text-sm font-medium',
  );

  const comparePriceClasses =
    tone === 'product'
      ? 'text-base sm:text-lg font-normal text-gray-400 line-through'
      : 'text-xs text-gray-400 line-through';

  return (
    <div className={containerClasses}>
      <div className={priceRowClasses}>
        {price ? <MoneyDisplay data={price} /> : null}
        {isSale && compareAtPrice ? (
          <span className={comparePriceClasses}>
            <MoneyDisplay data={compareAtPrice} />
          </span>
        ) : null}
      </div>
    </div>
  );
}
