import {useLocation} from 'react-router';
import type {
  MoneyV2,
  SelectedOption,
} from '@shopify/hydrogen/storefront-api-types';
import {useMemo} from 'react';

/**
 * Price threshold for determining if a variant is "free" (used for complimentary add-ons).
 * Variants at or below this price are hidden from product options and excluded from
 * default variant selection.
 */
const FREE_VARIANT_PRICE_THRESHOLD = 0;

type PriceHolder = {price?: Pick<MoneyV2, 'amount'> | null} | null | undefined;

/**
 * Check if a variant has a free price (amount = 0).
 * Free variants are typically complimentary add-ons that should be hidden from selection UI.
 */
export function isFreeVariant(variant: PriceHolder): boolean {
  return Number(variant?.price?.amount ?? 0) <= FREE_VARIANT_PRICE_THRESHOLD;
}

/**
 * Check if a variant has a paid price (amount > 0).
 * Inverse of isFreeVariant for cleaner conditional expressions.
 */
export function isPaidVariant(variant: PriceHolder): boolean {
  return Number(variant?.price?.amount ?? 0) > FREE_VARIANT_PRICE_THRESHOLD;
}

export function useVariantUrl(
  handle: string,
  selectedOptions?: SelectedOption[],
) {
  const {pathname} = useLocation();

  return useMemo(() => {
    return getVariantUrl({
      handle,
      pathname,
      searchParams: new URLSearchParams(),
      selectedOptions,
    });
  }, [handle, selectedOptions, pathname]);
}

export function getVariantUrl({
  handle,
  pathname,
  searchParams,
  selectedOptions,
}: {
  handle: string;
  pathname: string;
  searchParams: URLSearchParams;
  selectedOptions?: SelectedOption[];
}) {
  const match = /(\/[a-zA-Z]{2}-[a-zA-Z]{2}\/)/g.exec(pathname);
  const isLocalePathname = match && match.length > 0;

  const path = isLocalePathname
    ? `${match![0]}products/${handle}`
    : `/products/${handle}`;

  selectedOptions?.forEach((option) => {
    searchParams.set(option.name, option.value);
  });

  const searchString = searchParams.toString();

  return path + (searchString ? '?' + searchParams.toString() : '');
}
