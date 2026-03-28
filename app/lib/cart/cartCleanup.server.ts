import type {Cart} from '@shopify/hydrogen/storefront-api-types';
import {groupCartLines, isAnyAddonLine, isAnchorLine} from '~/lib/cart-groups';
import {CART_WARNING_MESSAGES} from '~/lib/constants/cartMessages';
import {
  OUT_OF_STOCK_WARNING_CODE,
  DELIVERY_FULL_WARNING_CODE,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';
import type {DeliveryVariantMap} from '~/lib/utils/deliveryVariants';
import {isDeliveryDateFull} from '~/lib/utils/deliveryVariants';
import type {OrderSelection} from '~/lib/types/order';

export type CartCleanupTargets = {
  lineIds: string[];
  unavailableLineIds: string[];
  orphanLineIds: string[];
  fullDeliveryDateLineIds: string[];
  warnings: CartWarningInput[];
};

export function getCartCleanupTargets(
  cartData: Cart | null,
  deliveryVariantMap?: DeliveryVariantMap,
  orderSelection?: OrderSelection | null,
): CartCleanupTargets {
  if (!cartData?.lines?.nodes?.length) {
    return {
      lineIds: [],
      unavailableLineIds: [],
      orphanLineIds: [],
      fullDeliveryDateLineIds: [],
      warnings: [],
    };
  }

  const groupedLines = groupCartLines(cartData.lines.nodes);
  const unavailableLineIds = new Set<string>();
  const orphanLineIds = new Set<string>();
  const fullDeliveryDateLineIds = new Set<string>();

  const selectedDate =
    orderSelection?.method === 'delivery' ? orderSelection.date : null;
  const isDateFull = Boolean(
    deliveryVariantMap &&
    selectedDate &&
    isDeliveryDateFull(selectedDate, deliveryVariantMap),
  );

  if (isDateFull) {
    for (const line of cartData.lines.nodes) {
      if (isAnchorLine(line)) {
        fullDeliveryDateLineIds.add(line.id);
      }
    }
  }

  const hasRealProducts = cartData.lines.nodes.some(
    (line) =>
      !isAnchorLine(line) && !isAnyAddonLine(line) && (line.quantity ?? 0) > 0,
  );

  if (!hasRealProducts && !orderSelection?.method) {
    for (const line of cartData.lines.nodes) {
      if (isAnchorLine(line)) {
        orphanLineIds.add(line.id);
      }
    }
  }

  for (const lines of groupedLines.values()) {
    const hasAddon = lines.some((line) => isAnyAddonLine(line));
    const hasMain = lines.some(
      (line) =>
        !isAnyAddonLine(line) &&
        !isAnchorLine(line) &&
        (line.quantity ?? 0) > 0,
    );
    const hasSoldOutMain = lines.some(
      (line) =>
        !isAnyAddonLine(line) &&
        !isAnchorLine(line) &&
        line.merchandise?.availableForSale === false,
    );

    if (hasSoldOutMain) {
      for (const line of lines) {
        unavailableLineIds.add(line.id);
      }
    } else {
      for (const line of lines) {
        if (
          isAnyAddonLine(line) &&
          line.merchandise?.availableForSale === false
        ) {
          unavailableLineIds.add(line.id);
        }
      }
    }

    if (hasAddon && !hasMain) {
      for (const line of lines) {
        // Exclude anchor lines from orphan-addon cleanup
        if (!isAnchorLine(line)) {
          orphanLineIds.add(line.id);
        }
      }
    }
  }

  const warnings: CartWarningInput[] = [];
  if (unavailableLineIds.size > 0) {
    warnings.push({
      code: OUT_OF_STOCK_WARNING_CODE,
      message: CART_WARNING_MESSAGES.SOLD_OUT,
    });
  }

  if (isDateFull) {
    warnings.push({
      code: DELIVERY_FULL_WARNING_CODE,
      message: CART_WARNING_MESSAGES.DELIVERY_FULL,
    });
  }

  const lineIds = Array.from(
    new Set([
      ...unavailableLineIds,
      ...orphanLineIds,
      ...fullDeliveryDateLineIds,
    ]),
  );

  return {
    lineIds,
    unavailableLineIds: Array.from(unavailableLineIds),
    orphanLineIds: Array.from(orphanLineIds),
    fullDeliveryDateLineIds: Array.from(fullDeliveryDateLineIds),
    warnings,
  };
}
