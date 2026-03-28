import {renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {useMetaPixel} from './useMetaPixel';

describe('useMetaPixel', () => {
  beforeEach(() => {
    delete window.fbq;
  });

  it('returns a stable tracking interface across renders', () => {
    const {result, rerender} = renderHook(() => useMetaPixel());
    const initialValue = result.current;

    rerender();

    expect(result.current).toBe(initialValue);
  });

  it('tracks view content with SKU-based content ids for product events', () => {
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    const {result} = renderHook(() => useMetaPixel());

    result.current.trackViewContent(
      [
        {
          item_id: 'gid://shopify/Product/123',
          item_name: 'Ribeye',
          item_variant_id: 'gid://shopify/ProductVariant/456',
          item_sku: 'RIBEYE-456',
          price: 42,
          quantity: 1,
          currency: 'SGD',
        },
      ],
      42,
      'SGD',
    );

    expect(fbq).toHaveBeenCalledWith('track', 'ViewContent', {
      content_ids: ['RIBEYE-456'],
      content_type: 'product',
      value: 42,
      currency: 'SGD',
    });
  });

  it('uses SKU-based content ids for product_group events (SKU-keyed catalogs)', () => {
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    const {result} = renderHook(() => useMetaPixel());

    result.current.trackInitiateCheckout(
      [
        {
          item_id: 'gid://shopify/Product/123',
          item_name: 'Ribeye',
          item_variant_id: 'gid://shopify/ProductVariant/456',
          item_sku: 'RIBEYE-456',
          price: 42,
          quantity: 2,
          currency: 'SGD',
        },
      ],
      84,
      'SGD',
    );

    expect(fbq).toHaveBeenCalledWith('track', 'InitiateCheckout', {
      content_ids: ['RIBEYE-456'],
      content_type: 'product_group',
      value: 84,
      currency: 'SGD',
    });
  });

  it('tracks purchases without throwing when fbq is unavailable', () => {
    const {result} = renderHook(() => useMetaPixel());

    expect(() => {
      result.current.trackPurchase('1001', 84, 'SGD', [
        {
          item_id: 'gid://shopify/Product/123',
          item_name: 'Ribeye',
          item_variant_id: 'gid://shopify/ProductVariant/456',
          price: 42,
          quantity: 2,
          currency: 'SGD',
        },
      ]);
    }).not.toThrow();
  });
});
