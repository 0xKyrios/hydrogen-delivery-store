import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {OptimisticCart} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {useMemo} from 'react';
import {subtractMoney} from '~/lib/utils/discounts';
import {
  getGiftCardTotal,
  getMerchandiseTotal,
  getShippingCost,
  getShippingDiscountAmount,
} from '~/lib/utils/cartPricing';
import {isAnchorLine} from '~/lib/cart-groups';
import {
  isDeliveryDateFull,
  type DeliveryVariantMap,
} from '~/lib/utils/deliveryVariants';

type UseCartSummaryPricingArgs = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  isDeliveryMethod: boolean;
  selection: {
    method?: string | null;
    date?: string | null;
    slot?: string | null;
  } | null;
  deliveryVariantMap?: DeliveryVariantMap | null;
};

export function useCartSummaryPricing({
  cart,
  isDeliveryMethod,
  selection,
  deliveryVariantMap,
}: UseCartSummaryPricingArgs) {
  const anchorLine = cart?.lines?.nodes?.find(isAnchorLine);
  const anchorLineCost = anchorLine?.cost?.subtotalAmount;

  // Determine if we're showing the surcharge as a separate line item
  // Only subtract anchor cost from subtotal when we'll display it separately
  const deliverySurcharge = useMemo(
    () =>
      anchorLine ? parseFloat(anchorLine.cost?.totalAmount?.amount ?? '0') : 0,
    [anchorLine],
  );
  const showSurcharge = isDeliveryMethod && deliverySurcharge > 0;

  // Extract repeated values for efficiency
  const shippingCost = useMemo(() => getShippingCost(cart), [cart]);
  const giftCardTotal = useMemo(() => getGiftCardTotal(cart), [cart]);
  const merchandiseAfterDiscounts = useMemo(
    () => getMerchandiseTotal(cart, shippingCost, giftCardTotal),
    [cart, shippingCost, giftCardTotal],
  );

  // Delivery subtotal: amount customer pays for merchandise after ALL discounts (line-item + cart-level)
  // Excludes shipping cost and gift cards (payment method)
  const deliverySubtotal = useMemo(() => {
    const subtotal = merchandiseAfterDiscounts;
    if (showSurcharge) {
      return Math.max(0, subtotal - deliverySurcharge);
    }
    return subtotal;
  }, [merchandiseAfterDiscounts, showSurcharge, deliverySurcharge]);

  // Subtotal for UI display: merchandise total before all discounts (line-item + cart-level)
  // Subtract anchor line cost when showing surcharge as a separate line
  const subtotalAmount = useMemo((): MoneyV2 | null => {
    const cartSubtotal = cart?.cost?.subtotalAmount;
    if (!cartSubtotal?.amount || !cartSubtotal?.currencyCode) return null;

    const normalized: MoneyV2 = {
      amount: cartSubtotal.amount,
      currencyCode: cartSubtotal.currencyCode,
    };

    if (
      showSurcharge &&
      anchorLineCost?.amount &&
      anchorLineCost?.currencyCode
    ) {
      return subtractMoney(normalized, {
        amount: anchorLineCost.amount,
        currencyCode: anchorLineCost.currencyCode,
      });
    }

    return normalized;
  }, [cart?.cost?.subtotalAmount, anchorLineCost, showSurcharge]);

  // Discount amount for UI display: total merchandise discounts (line-item + cart-level)
  const cartDiscountAmount = useMemo((): MoneyV2 | null => {
    const subtotal = subtotalAmount?.amount
      ? parseFloat(subtotalAmount.amount)
      : 0;
    const discountAmount = Math.max(0, subtotal - merchandiseAfterDiscounts);

    if (discountAmount === 0) return null;

    return {
      amount: discountAmount.toFixed(2),
      currencyCode: subtotalAmount?.currencyCode ?? 'SGD',
    };
  }, [subtotalAmount, merchandiseAfterDiscounts]);

  const showDeliveryProgress = isDeliveryMethod;
  const surchargeCurrencyCode =
    subtotalAmount?.currencyCode ??
    anchorLine?.cost?.totalAmount?.currencyCode ??
    cart?.cost?.totalAmount?.currencyCode;

  const isSelectedDateFull = Boolean(
    selection?.method === 'delivery' &&
    selection?.date &&
    deliveryVariantMap &&
    isDeliveryDateFull(selection.date, deliveryVariantMap),
  );

  const hasShippingDiscount = useMemo(
    () =>
      cart?.discountAllocations?.some(
        (allocation) => allocation.targetType === 'SHIPPING_LINE',
      ) ?? false,
    [cart?.discountAllocations],
  );

  const shippingDiscountAmount = useMemo(
    () => getShippingDiscountAmount(cart),
    [cart],
  );

  const originalDeliveryCost =
    cart?.deliveryGroups?.nodes?.[0]?.selectedDeliveryOption?.estimatedCost ??
    null;

  const discountedDeliveryCost = useMemo((): MoneyV2 | null => {
    if (!originalDeliveryCost) return null;
    const originalAmount = parseFloat(originalDeliveryCost.amount);
    const discountedAmount = Math.max(
      0,
      originalAmount - shippingDiscountAmount,
    );
    return {
      amount: discountedAmount.toFixed(2),
      currencyCode: originalDeliveryCost.currencyCode,
    };
  }, [originalDeliveryCost, shippingDiscountAmount]);

  return {
    anchorLine,
    deliverySurcharge,
    showSurcharge,
    shippingCost,
    giftCardTotal,
    merchandiseAfterDiscounts,
    deliverySubtotal,
    subtotalAmount,
    cartDiscountAmount,
    showDeliveryProgress,
    surchargeCurrencyCode,
    isSelectedDateFull,
    hasShippingDiscount,
    shippingDiscountAmount,
    originalDeliveryCost,
    discountedDeliveryCost,
  };
}
