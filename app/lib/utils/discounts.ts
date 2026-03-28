import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import type {CartLineFieldsFragment as CartLine} from 'storefrontapi.generated';
import type {
  AggregatedDiscount,
  DiscountAllocationType,
} from '~/lib/types/discounts';

/**
 * Add two MoneyV2 values together
 * @param a - First money value
 * @param b - Second money value
 * @returns Sum of the two money values (must have same currencyCode)
 */
export function addMoney(a: MoneyV2, b: MoneyV2): MoneyV2 {
  if (a.currencyCode !== b.currencyCode) {
    throw new Error(
      `Cannot add money with different currencies: ${a.currencyCode} and ${b.currencyCode}`,
    );
  }

  return {
    amount: (parseFloat(a.amount) + parseFloat(b.amount)).toFixed(2),
    currencyCode: a.currencyCode,
  };
}

/**
 * Subtract one MoneyV2 value from another
 * @param a - Value to subtract from
 * @param b - Value to subtract
 * @returns Difference of the two money values (must have same currencyCode)
 */
export function subtractMoney(a: MoneyV2, b: MoneyV2): MoneyV2 {
  if (a.currencyCode !== b.currencyCode) {
    throw new Error(
      `Cannot subtract money with different currencies: ${a.currencyCode} and ${b.currencyCode}`,
    );
  }

  return {
    amount: (parseFloat(a.amount) - parseFloat(b.amount)).toFixed(2),
    currencyCode: a.currencyCode,
  };
}

/**
 * Aggregate discount allocations from main line and addon lines
 * Groups by code/title and sums the amounts
 * @param mainLine - Main cart line
 * @param addonLines - Array of addon cart lines
 * @returns Array of aggregated discounts grouped by label
 */
export function aggregateGroupDiscounts(
  mainLine: CartLine | null | undefined,
  addonLines: CartLine[],
): AggregatedDiscount[] {
  const discountMap = new Map<
    string,
    {type: DiscountAllocationType; total: MoneyV2}
  >();

  const allLines = mainLine ? [mainLine, ...addonLines] : addonLines;

  for (const line of allLines) {
    if (!line.discountAllocations?.length) continue;

    for (const allocation of line.discountAllocations) {
      const isCode = 'code' in allocation;
      const type: DiscountAllocationType = isCode ? 'code' : 'automatic';
      const label =
        (isCode
          ? allocation.code
          : 'title' in allocation
            ? allocation.title
            : '') || '';

      if (!label) continue;

      const existing = discountMap.get(label);
      if (existing) {
        existing.total = addMoney(existing.total, allocation.discountedAmount);
      } else {
        discountMap.set(label, {
          type,
          total: allocation.discountedAmount,
        });
      }
    }
  }

  return Array.from(discountMap.entries()).map(([label, {type, total}]) => ({
    type,
    label,
    totalAmount: total,
  }));
}
