import type {Maybe} from '@shopify/hydrogen/storefront-api-types';
import {CART_WARNING_MESSAGES} from '~/lib/constants/cartMessages';

export const OUT_OF_STOCK_WARNING_CODE = 'MERCHANDISE_OUT_OF_STOCK';
export const NOT_ENOUGH_STOCK_WARNING_CODE = 'MERCHANDISE_NOT_ENOUGH_STOCK';
export const DELIVERY_FULL_WARNING_CODE = 'DELIVERY_FULL';

export type CartWarningInput = {
  code: string;
  message: string;
  target?: Maybe<string>;
};

export const isSoldOutWarning = (
  warning?: CartWarningInput | null,
): boolean => {
  if (!warning) return false;
  return (
    warning.code === OUT_OF_STOCK_WARNING_CODE ||
    warning.message === CART_WARNING_MESSAGES.SOLD_OUT
  );
};

export const isDeliveryFullWarning = (
  warning?: CartWarningInput | null,
): boolean => {
  if (!warning) return false;
  return (
    warning.code === DELIVERY_FULL_WARNING_CODE ||
    warning.message === CART_WARNING_MESSAGES.DELIVERY_FULL
  );
};

export const hasSoldOutWarning = (
  warnings?: CartWarningInput[] | null,
): boolean => Boolean(warnings?.some(isSoldOutWarning));

export const hasDeliveryFullWarning = (
  warnings?: CartWarningInput[] | null,
): boolean => Boolean(warnings?.some(isDeliveryFullWarning));
