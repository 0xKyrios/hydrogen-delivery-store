import type {Cart} from '@shopify/hydrogen/storefront-api-types';
import {
  groupCartLines,
  isAnyAddonLine,
  type CartLineLike,
} from '~/lib/cart-groups';
import {getCartCleanupTargets} from '~/lib/cart/cartCleanup.server';
import {
  OUT_OF_STOCK_WARNING_CODE,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';

/**
 * Get line IDs for items that are no longer available for sale.
 * If a main product is unavailable, all lines in its group (including addons) are returned.
 * If only an addon is unavailable, only that addon line is returned.
 */
export function getUnavailableLineIds(cartData: Cart | null): string[] {
  return getCartCleanupTargets(cartData).unavailableLineIds;
}

/**
 * Extract line IDs from cart warnings with MERCHANDISE_OUT_OF_STOCK code.
 */
export function getOutOfStockLineIds(
  warnings: CartWarningInput[] | null | undefined,
): string[] {
  if (!warnings?.length) return [];
  return warnings
    .filter((warning) => warning?.code === OUT_OF_STOCK_WARNING_CODE)
    .map((warning) => warning?.target)
    .filter((target): target is string => Boolean(target));
}

/**
 * Expand warning target IDs to include related lines (addon groups).
 * If a main product is targeted, all lines in its group are returned.
 * If an addon is targeted, only that addon is returned.
 */
export function getLineIdsForWarningTargets(
  cartData: Cart | null,
  targets: string[],
): string[] {
  if (!cartData?.lines?.nodes?.length || targets.length === 0) {
    return targets;
  }

  const groupedLines = groupCartLines(cartData.lines.nodes);
  const lineIdToGroup = new Map<string, string[]>();
  const lineIdToLine = new Map<string, CartLineLike>();

  for (const lines of groupedLines.values()) {
    const lineIds = lines.map((line) => line.id);
    for (const line of lines) {
      lineIdToGroup.set(line.id, lineIds);
      lineIdToLine.set(line.id, line);
    }
  }

  const idsToRemove = new Set<string>();
  for (const targetId of targets) {
    const line = lineIdToLine.get(targetId);
    if (!line) {
      idsToRemove.add(targetId);
      continue;
    }

    if (isAnyAddonLine(line)) {
      idsToRemove.add(targetId);
      continue;
    }

    const lineIds = lineIdToGroup.get(targetId) ?? [targetId];
    for (const lineId of lineIds) {
      idsToRemove.add(lineId);
    }
  }

  return Array.from(idsToRemove);
}

/**
 * Merge two arrays of cart warnings, deduplicating by code + target.
 */
export function mergeWarnings(
  first: CartWarningInput[] | null | undefined,
  second: CartWarningInput[] | null | undefined,
): CartWarningInput[] | undefined {
  if (!first?.length) return second ?? undefined;
  if (!second?.length) return first ?? undefined;

  const combined = [...first];
  for (const warning of second) {
    if (
      !combined.some(
        (existing) =>
          existing?.code === warning?.code &&
          existing?.target === warning?.target,
      )
    ) {
      combined.push(warning);
    }
  }

  return combined;
}

/**
 * Get line IDs for orphaned addons (addons without a main product).
 * Returns all lines in groups where addons exist but no main product has quantity > 0.
 */
export function getOrphanAddonLineIds(cartData: Cart | null): string[] {
  return getCartCleanupTargets(cartData).orphanLineIds;
}

/**
 * Check if an error is a Shopify cart conflict error.
 */
export function isCartConflictError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return message.toLowerCase().includes('cart conflicted');
}

/**
 * Re-export the out of stock warning code for external use.
 */
export {OUT_OF_STOCK_WARNING_CODE};
