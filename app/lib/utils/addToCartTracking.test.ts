import type {OptimisticCart} from '@shopify/hydrogen';
import {describe, expect, it} from 'vitest';
import type {CartWarningInput} from '~/lib/utils/cartWarnings';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {
  buildCartQuantityMap,
  computeAcceptedGTMItems,
  type EnhancedCartLineInput,
  type TrackableCart,
} from './addToCartTracking';

type CartLineNode = NonNullable<CartApiQueryFragment['lines']>['nodes'][number];

function createMockCart(
  quantitiesByMerchandiseId: Record<string, number>,
): TrackableCart {
  const nodes = Object.entries(quantitiesByMerchandiseId).map(
    ([merchandiseId, quantity]) =>
      ({
        id: `line-${merchandiseId}`,
        quantity,
        merchandise: {
          id: merchandiseId,
          title: 'Test Variant',
          product: {
            id: `gid://shopify/Product/${merchandiseId.split('/').pop()}`,
            title: `Product ${merchandiseId}`,
            vendor: 'TestVendor',
          },
        },
        cost: {
          totalAmount: {
            amount: String(quantity * 10),
            currencyCode: 'SGD',
          },
        },
      }) as CartLineNode,
  );

  return {
    lines: {nodes},
  } as OptimisticCart<CartApiQueryFragment | null>;
}

function createRequestedLine(
  merchandiseId: string,
  quantity: number,
): EnhancedCartLineInput {
  return {
    merchandiseId,
    quantity,
    selectedVariant: {
      id: merchandiseId,
      title: 'Default Title',
      sku: `SKU-${merchandiseId.split('/').pop()}`,
      price: {amount: '10.00', currencyCode: 'SGD'},
      product: {
        id: `gid://shopify/Product/${merchandiseId.split('/').pop()}`,
        title: `Product ${merchandiseId}`,
        vendor: 'TestVendor',
      },
    },
  };
}

describe('buildCartQuantityMap', () => {
  it('returns an empty map for missing cart data', () => {
    expect(buildCartQuantityMap(null).size).toBe(0);
    expect(buildCartQuantityMap(undefined).size).toBe(0);
  });

  it('sums duplicate merchandise quantities across lines', () => {
    const cart = {
      lines: {
        nodes: [
          {
            id: 'line-1',
            quantity: 1,
            merchandise: {id: 'gid://shopify/ProductVariant/1'},
          },
          {
            id: 'line-2',
            quantity: 2,
            merchandise: {id: 'gid://shopify/ProductVariant/1'},
          },
          {
            id: 'line-3',
            quantity: 4,
            merchandise: {id: 'gid://shopify/ProductVariant/2'},
          },
        ],
      },
    } as unknown as TrackableCart;

    const quantities = buildCartQuantityMap(cart);

    expect(quantities.get('gid://shopify/ProductVariant/1')).toBe(3);
    expect(quantities.get('gid://shopify/ProductVariant/2')).toBe(4);
  });
});

describe('computeAcceptedGTMItems', () => {
  it('tracks a clean in-stock add using the requested quantity delta', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 2);

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({}),
      createMockCart({'gid://shopify/ProductVariant/1': 2}),
      undefined,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('tracks the accepted quantity for a partial-stock add', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 3 left. Added 3.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({}),
      createMockCart({'gid://shopify/ProductVariant/1': 3}),
      warnings,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('does not track a fully out-of-stock add', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 2);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_OUT_OF_STOCK',
        message: 'Sorry, this item is sold out.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({}),
      createMockCart({}),
      warnings,
    );

    expect(items).toHaveLength(0);
  });

  it('uses the cart delta instead of the final cart total for existing lines', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 3);

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({'gid://shopify/ProductVariant/1': 2}),
      createMockCart({'gid://shopify/ProductVariant/1': 5}),
      undefined,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('clamps an unexpected cart delta to the requested quantity', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 2);

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({'gid://shopify/ProductVariant/1': 1}),
      createMockCart({'gid://shopify/ProductVariant/1': 9}),
      undefined,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('falls back to requested quantities on clean adds when no snapshot is available', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 2);

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 2}),
      undefined,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('tracks warned adds when no cart existed before submit', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 3 left. Added 3.',
        target: 'line-1',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 3}),
      warnings,
      true,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('tracks clean lines while suppressing warned lines on first-cart multi-line adds', () => {
    const mainLine = createRequestedLine('gid://shopify/ProductVariant/1', 1);
    const addOnLine = createRequestedLine('gid://shopify/ProductVariant/2', 1);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_OUT_OF_STOCK',
        message: 'Sorry, this item is sold out.',
        target: 'line-2',
      },
    ];

    const items = computeAcceptedGTMItems(
      [mainLine, addOnLine],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 1}),
      warnings,
      true,
    );

    expect(items).toHaveLength(1);
    expect(items[0].item_variant_id).toBe('gid://shopify/ProductVariant/1');
    expect(items[0].quantity).toBe(1);
  });

  it('skips warned adds when prior cart state is unknown and warning uses a line id target', () => {
    const mainLine = createRequestedLine('gid://shopify/ProductVariant/1', 1);
    const addOnLine = createRequestedLine('gid://shopify/ProductVariant/2', 1);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_OUT_OF_STOCK',
        message: 'Sorry, this item is sold out.',
        target: 'line-2',
      },
    ];

    const items = computeAcceptedGTMItems(
      [mainLine, addOnLine],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 1}),
      warnings,
    );

    expect(items).toHaveLength(0);
  });

  it('tracks warned adds when no cart existed before submit and warning has no target', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 3 left. Added 3.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 3}),
      warnings,
      true,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('skips warned adds when prior cart state is unknown', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 3 left. Added 3.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 3}),
      warnings,
    );

    expect(items).toHaveLength(0);
  });

  it('skips tracking for warned adds even when cart has large existing quantity and no snapshot', () => {
    // Edge case: cart already had 10 items, user requested 5 more but got warned
    // Without snapshot, we'd incorrectly report min(5, 15) = 5 instead of actual delta
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 2 more available.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({'gid://shopify/ProductVariant/1': 12}), // 10 existing + 2 added
      warnings,
    );

    // Should skip tracking to avoid over-reporting
    expect(items).toHaveLength(0);
  });

  it('tracks warned adds correctly when snapshot IS available', () => {
    // This is the correct path: with snapshot we can compute actual delta
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
        message: 'Only 3 left. Added 3.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      createMockCart({'gid://shopify/ProductVariant/1': 0}), // Empty cart before
      createMockCart({'gid://shopify/ProductVariant/1': 3}), // 3 added
      warnings,
    );

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('still skips warned adds when the returned cart quantity is zero and no snapshot is available', () => {
    const line = createRequestedLine('gid://shopify/ProductVariant/1', 5);
    const warnings: CartWarningInput[] = [
      {
        code: 'MERCHANDISE_OUT_OF_STOCK',
        message: 'Sorry, this item is sold out.',
      },
    ];

    const items = computeAcceptedGTMItems(
      [line],
      null,
      createMockCart({}),
      warnings,
    );

    expect(items).toHaveLength(0);
  });

  it('keeps variantToGTMItem filtering for invalid tracking lines', () => {
    const items = computeAcceptedGTMItems(
      [
        {
          merchandiseId: 'gid://shopify/ProductVariant/1',
          quantity: 1,
          selectedVariant: {
            id: 'gid://shopify/ProductVariant/1',
            title: 'Default Title',
            product: {
              id: 'gid://shopify/Product/1',
              title: 'Product 1',
            },
          },
        },
      ],
      createMockCart({}),
      createMockCart({'gid://shopify/ProductVariant/1': 1}),
      undefined,
    );

    expect(items).toHaveLength(0);
  });

  describe('duplicate requested lines with same merchandiseId', () => {
    it('allocates accepted quantity across duplicate lines without over-reporting (partial acceptance)', () => {
      // Two requested lines share the same merchandiseId
      // Request 5 + 3 = 8 total, but only 3 accepted
      const line1 = createRequestedLine('gid://shopify/ProductVariant/1', 5);
      const line2 = createRequestedLine('gid://shopify/ProductVariant/1', 3);
      const warnings: CartWarningInput[] = [
        {
          code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
          message: 'Only 3 left. Added 3.',
          target: 'gid://shopify/ProductVariant/1',
        },
      ];

      const items = computeAcceptedGTMItems(
        [line1, line2],
        createMockCart({}),
        createMockCart({'gid://shopify/ProductVariant/1': 3}),
        warnings,
      );

      // Total quantity tracked should equal the accepted quantity (3), not 8
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      expect(totalQuantity).toBe(3);
      expect(items.length).toBeGreaterThanOrEqual(1);
    });

    it('allocates accepted quantity across duplicate lines (full acceptance)', () => {
      // Two requested lines share the same merchandiseId
      // Request 2 + 3 = 5 total, all accepted
      const line1 = createRequestedLine('gid://shopify/ProductVariant/1', 2);
      const line2 = createRequestedLine('gid://shopify/ProductVariant/1', 3);

      const items = computeAcceptedGTMItems(
        [line1, line2],
        createMockCart({}),
        createMockCart({'gid://shopify/ProductVariant/1': 5}),
        undefined,
      );

      // Total quantity tracked should equal the requested quantity (5)
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      expect(totalQuantity).toBe(5);
      expect(items).toHaveLength(2);
    });

    it('handles three duplicate lines with partial acceptance', () => {
      // Three requested lines share the same merchandiseId
      // Request 2 + 2 + 2 = 6 total, but only 4 accepted
      const line1 = createRequestedLine('gid://shopify/ProductVariant/1', 2);
      const line2 = createRequestedLine('gid://shopify/ProductVariant/1', 2);
      const line3 = createRequestedLine('gid://shopify/ProductVariant/1', 2);
      const warnings: CartWarningInput[] = [
        {
          code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
          message: 'Only 4 left. Added 4.',
          target: 'gid://shopify/ProductVariant/1',
        },
      ];

      const items = computeAcceptedGTMItems(
        [line1, line2, line3],
        createMockCart({}),
        createMockCart({'gid://shopify/ProductVariant/1': 4}),
        warnings,
      );

      // Total quantity tracked should equal the accepted quantity (4), not 6
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      expect(totalQuantity).toBe(4);
    });

    it('handles duplicate lines when existing cart has quantity and adds more (delta calculation)', () => {
      // Cart already has 2 of variant 1
      // Two requested lines add 1 + 2 = 3 more
      // Final cart has 5 (delta of 3)
      const line1 = createRequestedLine('gid://shopify/ProductVariant/1', 1);
      const line2 = createRequestedLine('gid://shopify/ProductVariant/1', 2);

      const items = computeAcceptedGTMItems(
        [line1, line2],
        createMockCart({'gid://shopify/ProductVariant/1': 2}),
        createMockCart({'gid://shopify/ProductVariant/1': 5}),
        undefined,
      );

      // Total quantity tracked should equal the delta (3), not 5
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      expect(totalQuantity).toBe(3);
    });

    it('skips tracking when all duplicate lines have zero accepted quantity', () => {
      const line1 = createRequestedLine('gid://shopify/ProductVariant/1', 2);
      const line2 = createRequestedLine('gid://shopify/ProductVariant/1', 3);
      const warnings: CartWarningInput[] = [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          message: 'Sorry, this item is sold out.',
          target: 'gid://shopify/ProductVariant/1',
        },
      ];

      const items = computeAcceptedGTMItems(
        [line1, line2],
        createMockCart({}),
        createMockCart({}),
        warnings,
      );

      expect(items).toHaveLength(0);
    });
  });
});
