import {CartForm, type OptimisticCartLineInput} from '@shopify/hydrogen';
import type {CartLine, QuantityDeltaRef} from './types';

export function resolveQuantityDelta(
  quantityDelta: number | QuantityDeltaRef,
): number {
  return typeof quantityDelta === 'number'
    ? quantityDelta
    : quantityDelta.current;
}

/**
 * Returns a unique key for cart update actions.
 * Actions modifying the same line items cancel each other to prevent race conditions.
 */
export function getUpdateKey(lineIds: string[]): string {
  return [CartForm.ACTIONS.LinesUpdate, ...lineIds].join('-');
}

export function getRemoveKey(lineIds: string[]): string {
  return [CartForm.ACTIONS.LinesRemove, ...lineIds].join('-');
}

export function getIconSize(isCompact: boolean, isMobile: boolean): string {
  if (isMobile && !isCompact) return 'h-4 w-4';
  return 'h-3 w-3';
}

export function getButtonSize(isCompact: boolean, isMobile: boolean): string {
  if (isCompact) return 'h-7 w-7';
  if (isMobile) return 'h-8 w-8';
  return '';
}

export function getSelectedVariantForOptimistic(
  line: CartLine,
): OptimisticCartLineInput['selectedVariant'] {
  const merchandise = line.merchandise;
  if (!merchandise) return undefined;

  const price = merchandise.price ?? line.cost?.amountPerQuantity;

  return {
    id: merchandise.id,
    title: merchandise.title,
    price: price
      ? {amount: price.amount, currencyCode: price.currencyCode}
      : undefined,
    product: merchandise.product
      ? {
          id: merchandise.product.id,
          title: merchandise.product.title,
          vendor: merchandise.product.vendor,
        }
      : undefined,
  };
}
