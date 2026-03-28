import type {Cart} from '@shopify/hydrogen/storefront-api-types';
import type {OrderSelection, CartValidationError} from '~/lib/types/order';
import {parseProductMetafields} from './metafields.server';
import {calculateAvailability} from './availability.server';
import type {AvailabilityOverride} from '~/lib/constants/order';
import type {DeliveryVariantMap} from './deliveryVariants';
import {isDeliveryDateFull} from './deliveryVariants';
import {isAnchorLine} from '~/lib/cart-groups';

export function validateCart(
  cart: Cart | null,
  orderSelection: OrderSelection | null,
  overrides: AvailabilityOverride[] = [],
  deliveryVariantMap?: DeliveryVariantMap,
): CartValidationError | null {
  if (!cart || !cart.lines?.nodes?.length) {
    return null;
  }

  if (!orderSelection) {
    return {
      type: 'no_selection',
      message: 'Please select your fulfillment method and date',
      suggestedAction: 'open_selector',
    };
  }

  if (!orderSelection.method) {
    if (orderSelection.date) {
      return {
        type: 'method_missing',
        message: 'Please select a fulfillment method',
        suggestedAction: 'select_method',
      };
    }
    return {
      type: 'no_selection',
      message: 'Please select your fulfillment method and date',
      suggestedAction: 'open_selector',
    };
  }

  if (
    orderSelection.method === 'delivery' &&
    orderSelection.date &&
    deliveryVariantMap &&
    isDeliveryDateFull(orderSelection.date, deliveryVariantMap)
  ) {
    return {
      type: 'date_invalid',
      message: 'Selected delivery date is no longer available',
      suggestedAction: 'change_date',
    };
  }

  if (orderSelection.method === 'delivery') {
    const hasAnchorLine = cart.lines.nodes.some(isAnchorLine);
    if (!hasAnchorLine) {
      return {
        type: 'anchor_missing',
        message: 'Delivery selection needs to be refreshed',
        suggestedAction: 'open_selector',
      };
    }
  }

  if (!orderSelection.slot) {
    return {
      type: 'slot_missing',
      message: 'Please select a time slot',
      suggestedAction: 'select_slot',
    };
  }

  if (!orderSelection.date) {
    return {
      type: 'incomplete_selection',
      message: 'Please select a date',
      suggestedAction: 'open_selector',
    };
  }

  // Only check availability if we have a complete selection
  let unavailableCount = 0;

  for (const line of cart.lines.nodes) {
    const product = line.merchandise?.product;
    if (!product?.metafields) continue;

    const metafields = parseProductMetafields(product);
    const tags = product.tags ?? [];
    const availability = calculateAvailability(
      orderSelection,
      metafields.blackoutDates || undefined,
      tags,
      overrides,
    );

    if (!availability.available) {
      unavailableCount += 1;
    }
  }

  if (unavailableCount > 0) {
    return {
      type: 'date_invalid',
      message: `${unavailableCount} item(s) unavailable for selected date`,
      suggestedAction: 'change_date',
    };
  }

  return null;
}
