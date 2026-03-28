import {Money} from '@shopify/hydrogen';
import type {
  MoneyV2 as StorefrontMoneyV2,
  UnitPriceMeasurement,
} from '@shopify/hydrogen/storefront-api-types';
import type {MoneyV2 as CustomerMoneyV2} from '@shopify/hydrogen/customer-account-api-types';
import type {PartialDeep} from 'type-fest';

type MoneyV2 = StorefrontMoneyV2 | CustomerMoneyV2;

interface MoneyDisplayProps {
  data: PartialDeep<MoneyV2> | null | undefined;
  withoutCurrency?: boolean;
  withoutTrailingZeros?: boolean;
  measurement?: UnitPriceMeasurement;
  measurementSeparator?: React.ReactNode;
  as?: React.ElementType;
  prefix?: string;
  [key: string]: unknown;
}

export function MoneyDisplay({
  data,
  withoutCurrency,
  withoutTrailingZeros,
  measurement,
  measurementSeparator,
  as = 'span',
  prefix,
  ...passthroughProps
}: MoneyDisplayProps) {
  if (!data?.amount) return null;

  const amount = Number(data.amount);
  if (Number.isNaN(amount)) return null;

  const currencyCode = data.currencyCode ?? 'SGD';

  if (currencyCode === 'SGD') {
    let formattedAmount = amount.toFixed(2);
    if (withoutTrailingZeros && amount % 1 === 0) {
      formattedAmount = amount.toFixed(0);
    }

    const Component = as;
    const currencyPrefix = withoutCurrency ? '' : 'S$';

    return (
      <Component {...passthroughProps}>
        {prefix}
        {currencyPrefix}
        {formattedAmount}
      </Component>
    );
  }

  return (
    <Money
      data={data}
      withoutCurrency={withoutCurrency}
      withoutTrailingZeros={withoutTrailingZeros}
      measurement={measurement}
      measurementSeparator={measurementSeparator}
      as={as}
      {...passthroughProps}
    />
  );
}
