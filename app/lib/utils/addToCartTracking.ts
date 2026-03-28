import type {OptimisticCart, OptimisticCartLineInput} from '@shopify/hydrogen';
import type {Maybe} from '@shopify/hydrogen/storefront-api-types';
import {variantToGTMItem, type GTMItem} from '~/hooks/useGTM';
import {
  NOT_ENOUGH_STOCK_WARNING_CODE,
  OUT_OF_STOCK_WARNING_CODE,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

export type TrackableCart =
  | OptimisticCart<CartApiQueryFragment | null>
  | CartApiQueryFragment
  | null
  | undefined;

/**
 * Extended cart line input with variant data for tracking.
 * Extends OptimisticCartLineInput with additional fields needed for GTM tracking.
 */
export interface EnhancedCartLineInput extends OptimisticCartLineInput {
  selectedVariant?: {
    id?: string;
    sku?: Maybe<string>;
    title?: string;
    price?: {amount: string; currencyCode: string};
    product?: {
      id?: string;
      title?: string;
      vendor?: string;
      tags?: string[];
    };
  };
  /** Parent relationship for nested cart lines (Storefront API 2025-10) */
  parent?: {merchandiseId?: string; lineId?: string};
}

/**
 * Build a map of merchandise IDs to the summed quantity currently in cart.
 */
export function buildCartQuantityMap(cart: TrackableCart): Map<string, number> {
  const map = new Map<string, number>();
  const cartLines = cart?.lines?.nodes;

  if (!cartLines) return map;

  for (const line of cartLines) {
    if (!line?.merchandise?.id) continue;
    map.set(
      line.merchandise.id,
      (map.get(line.merchandise.id) ?? 0) + (line.quantity ?? 0),
    );
  }

  return map;
}

function hasStockWarning(warnings: CartWarningInput[] | undefined): boolean {
  return Boolean(
    warnings?.some(
      (warning) =>
        warning?.code === OUT_OF_STOCK_WARNING_CODE ||
        warning?.code === NOT_ENOUGH_STOCK_WARNING_CODE,
    ),
  );
}

function getAcceptedQuantity({
  requestedQuantity,
  previousQuantity,
  currentQuantity,
  warnings,
  hadNoCartBeforeSubmit,
}: {
  requestedQuantity: number;
  previousQuantity: number | null;
  currentQuantity: number;
  warnings: CartWarningInput[] | undefined;
  hadNoCartBeforeSubmit?: boolean;
}): number {
  if (typeof previousQuantity === 'number') {
    return Math.min(
      requestedQuantity,
      Math.max(0, currentQuantity - previousQuantity),
    );
  }

  // No previous snapshot available
  if (!hasStockWarning(warnings)) {
    // Clean add without warnings - safe to use requested quantity
    return requestedQuantity;
  }

  if (hadNoCartBeforeSubmit) {
    return Math.min(requestedQuantity, currentQuantity);
  }

  // A stock warning with no previous snapshot on an existing/unknown cart makes
  // currentQuantity ambiguous because it is the post-mutation total, not the
  // accepted delta. Under-reporting is preferable to inflating analytics.
  return 0;
}

/**
 * Compute GTM items for tracking based on accepted cart deltas.
 *
 * Rules:
 * - If nothing was added, return empty array (no tracking).
 * - If something was added, include it in tracking.
 * - For OUT_OF_STOCK warnings: exclude items with zero accepted quantity.
 * - For NOT_ENOUGH_STOCK warnings: track with the actual accepted quantity.
 * - Toast behavior is independent of tracking.
 * - When multiple requested lines share the same merchandiseId, allocate
 *   the accepted quantity across them without exceeding the actual cart delta.
 *
 * @param requestedLines - The lines that were requested to be added
 * @param previousCart - The cart snapshot from immediately before submission
 * @param currentCart - The cart returned from the successful add mutation
 * @param warnings - Any warnings returned from the cart mutation
 * @returns Array of GTM items to track, or empty array if nothing valid to track
 */
export function computeAcceptedGTMItems(
  requestedLines: Array<EnhancedCartLineInput>,
  previousCart: TrackableCart,
  currentCart: TrackableCart,
  warnings: CartWarningInput[] | undefined,
  hadNoCartBeforeSubmit: boolean = false,
): GTMItem[] {
  const previousQuantities = buildCartQuantityMap(previousCart);
  const currentQuantities = buildCartQuantityMap(currentCart);
  const hasPreviousSnapshot = Boolean(previousCart?.lines?.nodes);
  const requestedQuantities = new Map<string, number>();

  for (const line of requestedLines) {
    requestedQuantities.set(
      line.merchandiseId,
      (requestedQuantities.get(line.merchandiseId) ?? 0) + (line.quantity ?? 1),
    );
  }

  const remainingAcceptedByMerchandiseId = new Map<string, number>();

  for (const [merchandiseId, requestedQuantity] of requestedQuantities) {
    const previousQuantity = hasPreviousSnapshot
      ? (previousQuantities.get(merchandiseId) ?? 0)
      : null;
    const currentQuantity = currentQuantities.get(merchandiseId) ?? 0;

    remainingAcceptedByMerchandiseId.set(
      merchandiseId,
      getAcceptedQuantity({
        requestedQuantity,
        previousQuantity,
        currentQuantity,
        warnings,
        hadNoCartBeforeSubmit,
      }),
    );
  }

  const gtmItems: GTMItem[] = [];

  for (const line of requestedLines) {
    const merchandiseId = line.merchandiseId;
    const remainingAccepted =
      remainingAcceptedByMerchandiseId.get(merchandiseId) ?? 0;

    if (remainingAccepted <= 0) continue;

    const lineAccepted = Math.min(line.quantity ?? 1, remainingAccepted);
    if (lineAccepted <= 0) continue;

    const gtmItem = variantToGTMItem(
      merchandiseId,
      lineAccepted,
      line.selectedVariant,
    );

    if (!gtmItem) continue;

    gtmItems.push(gtmItem);
    remainingAcceptedByMerchandiseId.set(
      merchandiseId,
      remainingAccepted - lineAccepted,
    );
  }

  return gtmItems;
}
