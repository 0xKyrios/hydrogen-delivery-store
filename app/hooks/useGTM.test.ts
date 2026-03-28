import {renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it} from 'vitest';
import {useGTM} from './useGTM';

describe('useGTM', () => {
  beforeEach(() => {
    window.dataLayer = [];
  });

  it('tracks add_to_cart without Meta-specific payload fields', () => {
    const {result} = renderHook(() => useGTM());

    result.current.trackAddToCart(
      [
        {
          item_id: 'gid://shopify/Product/1',
          item_name: 'Ribeye',
          item_variant_id: 'gid://shopify/ProductVariant/1',
          item_sku: 'RIBEYE-1',
          price: 10,
          quantity: 2,
          currency: 'SGD',
        },
      ],
      20,
      'SGD',
      'event-1',
    );

    expect(window.dataLayer).toHaveLength(2);
    expect(window.dataLayer?.[1]).toEqual({
      event: 'add_to_cart',
      event_id: 'event-1',
      ecommerce: {
        currency: 'SGD',
        value: 20,
        items: [
          expect.objectContaining({
            item_id: 'gid://shopify/Product/1',
            quantity: 2,
          }),
        ],
      },
    });
    expect(window.dataLayer?.[1]).not.toHaveProperty('content_ids');
    expect(window.dataLayer?.[1]).not.toHaveProperty('content_type');
  });

  it('tracks view_item without Meta-specific payload fields', () => {
    const {result} = renderHook(() => useGTM());

    result.current.trackViewItem(
      'gid://shopify/Product/1',
      'Ribeye',
      {
        id: 'gid://shopify/ProductVariant/1',
        sku: 'RIBEYE-1',
        title: 'Default Title',
        price: {amount: '10.00', currencyCode: 'SGD'},
      },
      'TestVendor',
      true,
      'event-2',
    );

    expect(window.dataLayer?.[1]).toEqual({
      event: 'view_item',
      event_id: 'event-2',
      ecommerce: {
        currency: 'SGD',
        value: 10,
        items: [
          expect.objectContaining({
            item_id: 'gid://shopify/Product/1',
            item_name: 'Ribeye',
          }),
        ],
      },
    });
    expect(window.dataLayer?.[1]).not.toHaveProperty('content_ids');
    expect(window.dataLayer?.[1]).not.toHaveProperty('content_type');
  });
});
