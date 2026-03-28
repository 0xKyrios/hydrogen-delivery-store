import {describe, it, expect} from 'vitest';
import type {Cart} from '@shopify/hydrogen/storefront-api-types';
import {getCartCleanupTargets} from '~/lib/cart/cartCleanup.server';
import {CART_WARNING_MESSAGES} from '~/lib/constants/cartMessages';
import {
  DELIVERY_FULL_WARNING_CODE,
  OUT_OF_STOCK_WARNING_CODE,
} from '~/lib/utils/cartWarnings';
import type {OrderSelection} from '~/lib/types/order';

function createMockLine(
  id: string,
  options: {
    availableForSale?: boolean;
    isAddon?: boolean;
    isAnchor?: boolean;
    parentLineId?: string;
    quantity?: number;
  } = {},
) {
  const {
    availableForSale = true,
    isAddon = false,
    isAnchor = false,
    parentLineId,
    quantity = 1,
  } = options;

  const attributes: Array<{key: string; value: string}> = [];
  if (isAddon) {
    attributes.push({key: '_bundle_id', value: 'bundle-test-id'});
  }

  const cost = {
    totalAmount: {
      amount: isAddon ? '10.0' : '50.0',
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
      sku: isAnchor ? 'METHOD-DELIVERY' : undefined,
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

function sortIds(ids: string[]) {
  return [...ids].sort();
}

describe('getCartCleanupTargets', () => {
  it('returns empty targets for null cart', () => {
    expect(getCartCleanupTargets(null)).toEqual({
      lineIds: [],
      unavailableLineIds: [],
      orphanLineIds: [],
      fullDeliveryDateLineIds: [],
      warnings: [],
    });
  });

  it('removes unavailable main and group lines', () => {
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

    const result = getCartCleanupTargets(cart);
    expect(sortIds(result.unavailableLineIds)).toEqual(
      sortIds(['main-1', 'addon-1']),
    );
    expect(result.orphanLineIds).toEqual([]);
    expect(result.fullDeliveryDateLineIds).toEqual([]);
    expect(sortIds(result.lineIds)).toEqual(sortIds(['main-1', 'addon-1']));
    expect(result.warnings).toEqual([
      {
        code: OUT_OF_STOCK_WARNING_CODE,
        message: CART_WARNING_MESSAGES.SOLD_OUT,
      },
    ]);
  });

  it('removes unavailable addon only', () => {
    const cart = createMockCart([
      createMockLine('main-1', {}),
      createMockLine('addon-1', {
        availableForSale: false,
        isAddon: true,
        parentLineId: 'main-1',
      }),
    ]);

    const result = getCartCleanupTargets(cart);
    expect(sortIds(result.unavailableLineIds)).toEqual(sortIds(['addon-1']));
    expect(result.orphanLineIds).toEqual([]);
    expect(result.fullDeliveryDateLineIds).toEqual([]);
    expect(sortIds(result.lineIds)).toEqual(sortIds(['addon-1']));
    expect(result.warnings).toEqual([
      {
        code: OUT_OF_STOCK_WARNING_CODE,
        message: CART_WARNING_MESSAGES.SOLD_OUT,
      },
    ]);
  });

  it('removes orphan addon groups when main quantity is zero', () => {
    const cart = createMockCart([
      createMockLine('main-1', {quantity: 0}),
      createMockLine('addon-1', {
        isAddon: true,
        parentLineId: 'main-1',
        quantity: 1,
      }),
    ]);

    const result = getCartCleanupTargets(cart);
    expect(result.unavailableLineIds).toEqual([]);
    expect(sortIds(result.orphanLineIds)).toEqual(
      sortIds(['main-1', 'addon-1']),
    );
    expect(result.fullDeliveryDateLineIds).toEqual([]);
    expect(sortIds(result.lineIds)).toEqual(sortIds(['main-1', 'addon-1']));
    expect(result.warnings).toEqual([]);
  });

  it('prioritizes sold-out warning when both sold-out and orphan conditions exist', () => {
    const cart = createMockCart([
      createMockLine('main-1', {
        availableForSale: false,
        quantity: 0,
      }),
      createMockLine('addon-1', {
        isAddon: true,
        parentLineId: 'main-1',
        quantity: 1,
      }),
    ]);

    const result = getCartCleanupTargets(cart);
    expect(sortIds(result.unavailableLineIds)).toEqual(
      sortIds(['main-1', 'addon-1']),
    );
    expect(sortIds(result.orphanLineIds)).toEqual(
      sortIds(['main-1', 'addon-1']),
    );
    expect(result.fullDeliveryDateLineIds).toEqual([]);
    expect(result.warnings).toEqual([
      {
        code: OUT_OF_STOCK_WARNING_CODE,
        message: CART_WARNING_MESSAGES.SOLD_OUT,
      },
    ]);
  });

  it('does NOT trigger sold-out warning for anchor lines', () => {
    const cart = createMockCart([
      createMockLine('main-1', {availableForSale: true}),
      createMockLine('anchor-1', {
        isAnchor: true,
        availableForSale: false,
      }),
    ]);

    const result = getCartCleanupTargets(cart);
    expect(result.unavailableLineIds).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('flags anchor for full delivery dates', () => {
    const cart = createMockCart([
      createMockLine('anchor-1', {isAnchor: true}),
      createMockLine('product-1'),
    ]);

    const orderSelection: OrderSelection = {
      method: 'delivery',
      date: '2026-01-16',
      slot: null,
    };

    const deliveryVariantMap = {
      '2026-01-16': {
        variantId: 'variant-1',
        sku: 'DELIVERY-2026-01-16',
        availableForSale: false,
        price: 10,
        currencyCode: 'SGD',
        date: '2026-01-16',
      },
    };

    const result = getCartCleanupTargets(
      cart,
      deliveryVariantMap,
      orderSelection,
    );

    expect(result.fullDeliveryDateLineIds).toEqual(['anchor-1']);
    expect(result.lineIds).toContain('anchor-1');
    expect(result.warnings).toContainEqual({
      code: DELIVERY_FULL_WARNING_CODE,
      message: CART_WARNING_MESSAGES.DELIVERY_FULL,
    });
  });

  describe('anchor line orphan behavior', () => {
    it('marks anchor as orphan when no products AND no method selected', () => {
      const cart = createMockCart([
        createMockLine('anchor-1', {isAnchor: true}),
      ]);

      const result = getCartCleanupTargets(cart, undefined, null);
      expect(result.orphanLineIds).toEqual(['anchor-1']);
      expect(result.lineIds).toEqual(['anchor-1']);
    });

    it('preserves anchor when no products BUT method IS selected', () => {
      const cart = createMockCart([
        createMockLine('anchor-1', {isAnchor: true}),
      ]);

      const orderSelection: OrderSelection = {
        method: 'delivery',
        date: null,
        slot: null,
      };

      const result = getCartCleanupTargets(cart, undefined, orderSelection);
      expect(result.orphanLineIds).toEqual([]);
      expect(result.lineIds).toEqual([]);
    });

    it('preserves anchor when products exist regardless of method', () => {
      const cart = createMockCart([
        createMockLine('anchor-1', {isAnchor: true}),
        createMockLine('product-1'),
      ]);

      const result = getCartCleanupTargets(cart, undefined, null);
      expect(result.orphanLineIds).toEqual([]);
      expect(result.lineIds).toEqual([]);
    });
  });

  describe('orphan-addon with anchor lines', () => {
    it('still marks add-ons as orphaned when only an anchor line is present', () => {
      const cart = createMockCart([
        createMockLine('addon-1', {
          isAddon: true,
          parentLineId: 'main-1',
        }),
        createMockLine('anchor-1', {isAnchor: true}),
      ]);

      const result = getCartCleanupTargets(cart);
      expect(result.orphanLineIds).toContain('addon-1');
    });

    it('still marks anchor as orphan via top-level check when no products and no method', () => {
      // Anchor should still be orphaned via the top-level hasRealProducts check
      // when there are no products at all and no method selected
      const cart = createMockCart([
        createMockLine('anchor-1', {isAnchor: true}),
      ]);

      const result = getCartCleanupTargets(cart, undefined, null);
      expect(result.orphanLineIds).toEqual(['anchor-1']);
    });
  });
});
