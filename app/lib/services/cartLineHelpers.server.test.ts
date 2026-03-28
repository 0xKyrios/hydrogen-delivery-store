import {describe, it, expect} from 'vitest';
import type {Cart, CartWarning} from '@shopify/hydrogen/storefront-api-types';
import {
  getUnavailableLineIds,
  getOutOfStockLineIds,
  getLineIdsForWarningTargets,
  mergeWarnings,
  getOrphanAddonLineIds,
  isCartConflictError,
} from './cartLineHelpers.server';

// Helper to create mock cart lines with parentRelationship support
function createMockLine(
  id: string,
  options: {
    availableForSale?: boolean;
    isAddon?: boolean;
    isComplimentaryAddon?: boolean;
    parentLineId?: string;
    quantity?: number;
  } = {},
) {
  const {
    availableForSale = true,
    isAddon = false,
    isComplimentaryAddon = false,
    parentLineId,
    quantity = 1,
  } = options;

  const attributes: Array<{key: string; value: string}> = [];
  if (isAddon || isComplimentaryAddon) {
    attributes.push({key: '_bundle_id', value: 'bundle-test-id'});
  }

  const cost = {
    totalAmount: {
      amount: isComplimentaryAddon ? '0.0' : isAddon ? '10.0' : '50.0',
      currencyCode: 'SGD',
    },
  };

  return {
    id,
    quantity,
    attributes,
    cost,
    merchandise: {
      availableForSale,
      product: {id: `product-${id}`, tags: []},
    },
    // Storefront API 2025-10 nested cart lines
    parentRelationship: parentLineId
      ? {parent: {id: parentLineId, merchandise: {id: `merch-${parentLineId}`}}}
      : null,
  };
}

function createMockCart(lines: ReturnType<typeof createMockLine>[]): Cart {
  return {
    lines: {nodes: lines},
  } as unknown as Cart;
}

describe('cartLineHelpers', () => {
  describe('getUnavailableLineIds', () => {
    it('returns empty array for null cart', () => {
      expect(getUnavailableLineIds(null)).toEqual([]);
    });

    it('returns empty array for cart with no lines', () => {
      const cart = createMockCart([]);
      expect(getUnavailableLineIds(cart)).toEqual([]);
    });

    it('returns empty array when all items are available', () => {
      const cart = createMockCart([
        createMockLine('line-1', {availableForSale: true}),
        createMockLine('line-2', {availableForSale: true}),
      ]);
      expect(getUnavailableLineIds(cart)).toEqual([]);
    });

    it('returns unavailable main product line', () => {
      const cart = createMockCart([
        createMockLine('line-1', {availableForSale: false}),
        createMockLine('line-2', {availableForSale: true}),
      ]);
      expect(getUnavailableLineIds(cart)).toEqual(['line-1']);
    });

    it('returns all lines in group when main product is unavailable', () => {
      const cart = createMockCart([
        createMockLine('main-1', {
          availableForSale: false,
        }),
        createMockLine('addon-1', {
          availableForSale: true,
          isAddon: true,
          parentLineId: 'main-1',
        }),
      ]);
      const result = getUnavailableLineIds(cart);
      expect(result).toContain('main-1');
      expect(result).toContain('addon-1');
      expect(result).toHaveLength(2);
    });

    it('returns only unavailable addon when main is available', () => {
      const cart = createMockCart([
        createMockLine('main-1', {
          availableForSale: true,
        }),
        createMockLine('addon-1', {
          availableForSale: false,
          isAddon: true,
          parentLineId: 'main-1',
        }),
      ]);
      expect(getUnavailableLineIds(cart)).toEqual(['addon-1']);
    });
  });

  describe('getOutOfStockLineIds', () => {
    it('returns empty array for null/undefined warnings', () => {
      expect(getOutOfStockLineIds(null)).toEqual([]);
      expect(getOutOfStockLineIds(undefined)).toEqual([]);
    });

    it('returns empty array for empty warnings', () => {
      expect(getOutOfStockLineIds([])).toEqual([]);
    });

    it('extracts line IDs from out of stock warnings', () => {
      const warnings: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-2',
          message: 'Out of stock',
        },
      ];
      expect(getOutOfStockLineIds(warnings)).toEqual(['line-1', 'line-2']);
    });

    it('ignores warnings with other codes', () => {
      const warnings: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
        {code: 'DISCOUNT_NOT_FOUND', target: 'line-2', message: 'Other'},
      ];
      expect(getOutOfStockLineIds(warnings)).toEqual(['line-1']);
    });

    it('filters out warnings without targets', () => {
      const warnings = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
        {code: 'MERCHANDISE_OUT_OF_STOCK', target: null, message: 'No target'},
      ] as CartWarning[];
      expect(getOutOfStockLineIds(warnings)).toEqual(['line-1']);
    });
  });

  describe('getLineIdsForWarningTargets', () => {
    it('returns targets as-is when cart is null', () => {
      expect(getLineIdsForWarningTargets(null, ['line-1'])).toEqual(['line-1']);
    });

    it('returns empty array when no targets', () => {
      const cart = createMockCart([createMockLine('line-1')]);
      expect(getLineIdsForWarningTargets(cart, [])).toEqual([]);
    });

    it('returns all group lines when main product is targeted', () => {
      const cart = createMockCart([
        createMockLine('main-1', {}),
        createMockLine('addon-1', {isAddon: true, parentLineId: 'main-1'}),
      ]);
      const result = getLineIdsForWarningTargets(cart, ['main-1']);
      expect(result).toContain('main-1');
      expect(result).toContain('addon-1');
    });

    it('returns only addon when addon is targeted', () => {
      const cart = createMockCart([
        createMockLine('main-1', {}),
        createMockLine('addon-1', {isAddon: true, parentLineId: 'main-1'}),
      ]);
      expect(getLineIdsForWarningTargets(cart, ['addon-1'])).toEqual([
        'addon-1',
      ]);
    });

    it('returns only complimentary addon when complimentary addon is targeted', () => {
      const cart = createMockCart([
        createMockLine('main-1', {}),
        createMockLine('addon-1', {isAddon: true, parentLineId: 'main-1'}),
        createMockLine('complimentary-1', {
          isComplimentaryAddon: true,
          parentLineId: 'main-1',
        }),
      ]);
      // When complimentary addon is out of stock, only remove it - not the main product or paid addons
      expect(getLineIdsForWarningTargets(cart, ['complimentary-1'])).toEqual([
        'complimentary-1',
      ]);
    });

    it('includes unknown target IDs as-is', () => {
      const cart = createMockCart([createMockLine('line-1')]);
      expect(getLineIdsForWarningTargets(cart, ['unknown-id'])).toEqual([
        'unknown-id',
      ]);
    });
  });

  describe('mergeWarnings', () => {
    it('returns undefined when both are null/undefined', () => {
      expect(mergeWarnings(null, null)).toBeUndefined();
      expect(mergeWarnings(undefined, undefined)).toBeUndefined();
    });

    it('returns the non-empty array when one side is empty', () => {
      // Empty array is treated as "no warnings" but still returned when the other is null
      expect(mergeWarnings([], null)).toBeUndefined();
      expect(mergeWarnings(null, [])).toEqual([]);
    });

    it('returns first when second is empty', () => {
      const warnings: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
      ];
      expect(mergeWarnings(warnings, null)).toEqual(warnings);
    });

    it('returns second when first is empty', () => {
      const warnings: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
      ];
      expect(mergeWarnings(null, warnings)).toEqual(warnings);
    });

    it('merges and deduplicates warnings', () => {
      const first: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        },
      ];
      const second: CartWarning[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          target: 'line-1',
          message: 'Out of stock',
        }, // duplicate
        {
          code: 'DISCOUNT_NOT_FOUND',
          target: 'line-2',
          message: 'Discount not found',
        }, // new
      ];
      const result = mergeWarnings(first, second);
      expect(result).toHaveLength(2);
      expect(result).toContainEqual({
        code: 'MERCHANDISE_OUT_OF_STOCK',
        target: 'line-1',
        message: 'Out of stock',
      });
      expect(result).toContainEqual({
        code: 'DISCOUNT_NOT_FOUND',
        target: 'line-2',
        message: 'Discount not found',
      });
    });
  });

  describe('getOrphanAddonLineIds', () => {
    it('returns empty array for null cart', () => {
      expect(getOrphanAddonLineIds(null)).toEqual([]);
    });

    it('returns empty array when no orphan addons exist', () => {
      const cart = createMockCart([
        createMockLine('main-1', {quantity: 1}),
        createMockLine('addon-1', {
          isAddon: true,
          parentLineId: 'main-1',
          quantity: 1,
        }),
      ]);
      expect(getOrphanAddonLineIds(cart)).toEqual([]);
    });

    it('returns orphan addon when main has quantity 0', () => {
      const cart = createMockCart([
        createMockLine('main-1', {quantity: 0}),
        createMockLine('addon-1', {
          isAddon: true,
          parentLineId: 'main-1',
          quantity: 1,
        }),
      ]);
      const result = getOrphanAddonLineIds(cart);
      expect(result).toContain('main-1');
      expect(result).toContain('addon-1');
    });

    it('returns all lines in group as orphans when main has quantity 0', () => {
      const cart = createMockCart([
        createMockLine('main-1', {quantity: 0}),
        createMockLine('addon-1', {
          isAddon: true,
          parentLineId: 'main-1',
          quantity: 1,
        }),
        createMockLine('addon-2', {
          isAddon: true,
          parentLineId: 'main-1',
          quantity: 1,
        }),
      ]);
      const result = getOrphanAddonLineIds(cart);
      expect(result).toContain('main-1');
      expect(result).toContain('addon-1');
      expect(result).toContain('addon-2');
    });
  });

  describe('isCartConflictError', () => {
    it('returns true for cart conflict error', () => {
      const error = new Error('Cart conflicted with another request');
      expect(isCartConflictError(error)).toBe(true);
    });

    it('returns true for case-insensitive match', () => {
      const error = new Error('CART CONFLICTED');
      expect(isCartConflictError(error)).toBe(true);
    });

    it('returns false for other errors', () => {
      const error = new Error('Network error');
      expect(isCartConflictError(error)).toBe(false);
    });

    it('handles non-Error values', () => {
      expect(isCartConflictError('cart conflicted')).toBe(true);
      expect(isCartConflictError(null)).toBe(false);
      expect(isCartConflictError(undefined)).toBe(false);
    });
  });
});
