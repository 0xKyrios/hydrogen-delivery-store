import type {OptimisticCart} from '@shopify/hydrogen';
import type {Maybe} from '@shopify/hydrogen/storefront-api-types';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

type CartPricingInput =
  | Maybe<OptimisticCart<CartApiQueryFragment | null>>
  | undefined;

export function getShippingCost(cart: CartPricingInput): number {
  const amount =
    cart?.deliveryGroups?.nodes?.[0]?.selectedDeliveryOption?.estimatedCost
      ?.amount;
  return amount ? parseFloat(amount) : 0;
}

export function getGiftCardTotal(cart: CartPricingInput): number {
  return (
    cart?.appliedGiftCards?.reduce(
      (sum, card) => sum + parseFloat(card.amountUsed.amount),
      0,
    ) ?? 0
  );
}

export function getMerchandiseTotal(
  cart: CartPricingInput,
  shippingCost: number,
  giftCardTotal: number,
): number {
  const total = cart?.cost?.totalAmount?.amount
    ? parseFloat(cart.cost.totalAmount.amount)
    : 0;
  return Math.max(0, total - shippingCost - giftCardTotal);
}

export function getShippingDiscountAmount(cart: CartPricingInput): number {
  if (!cart?.discountAllocations) return 0;
  return cart.discountAllocations
    .filter((allocation) => allocation.targetType === 'SHIPPING_LINE')
    .reduce(
      (sum, allocation) => sum + parseFloat(allocation.discountedAmount.amount),
      0,
    );
}
