import {describe, it, expect, vi} from 'vitest';
import {
  updateCartAttributes,
  updateCartDeliveryPreference,
} from './cartAttributes.server';
import {logger} from './logger.server';

// Mock logger to avoid console noise and verify calls
vi.mock('./logger.server', () => ({
  logger: {
    warn: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe('updateCartAttributes', () => {
  it('should throw error when fulfillment method is selected but date is missing', async () => {
    const storefront = {
      mutate: vi.fn(),
    } as any;
    const cartId = 'cart-123';
    const selection = {
      method: 'delivery',
      date: '', // Missing date
      slot: '09:00-13:00',
    } as any;

    await expect(
      updateCartAttributes(storefront, cartId, selection),
    ).rejects.toThrow(
      'Delivery date is required when fulfillment method is selected',
    );

    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('Cart attribute update skipped'),
      expect.objectContaining({
        cartId,
        fulfillmentMethod: 'delivery',
      }),
    );

    expect(storefront.mutate).not.toHaveBeenCalled();
  });

  it('should update attributes when selection is valid', async () => {
    const storefront = {
      mutate: vi.fn().mockResolvedValue({
        cartAttributesUpdate: {
          cart: {id: 'cart-123'},
          userErrors: [],
        },
      }),
    } as any;
    const cartId = 'cart-123';
    const selection = {
      method: 'delivery',
      date: '2026-02-01',
      slot: '09:00-13:00',
    } as any;

    await updateCartAttributes(storefront, cartId, selection);

    expect(logger.info).toHaveBeenCalledWith(
      expect.stringContaining('Updating cart attributes'),
      expect.anything(),
    );

    expect(storefront.mutate).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        variables: {
          cartId,
          attributes: expect.arrayContaining([
            {key: 'order_fulfillment_method', value: 'delivery'},
            {key: 'order_delivery_date', value: '2026-02-01'},
          ]),
        },
      }),
    );
  });
});

describe('updateCartDeliveryPreference', () => {
  it('should call storefront.mutate with correct parameters for pickup', async () => {
    const storefront = {
      mutate: vi.fn().mockResolvedValue({
        cartBuyerIdentityUpdate: {
          cart: {id: 'cart-id'},
          userErrors: [],
        },
      }),
    } as any;

    await updateCartDeliveryPreference(storefront, 'cart-id', 'pickup');

    expect(storefront.mutate).toHaveBeenCalledWith(
      expect.stringContaining('mutation CartBuyerIdentityUpdate'),
      expect.objectContaining({
        variables: {
          cartId: 'cart-id',
          buyerIdentity: {
            preferences: {
              delivery: {
                deliveryMethod: ['PICK_UP'],
              },
            },
          },
        },
      }),
    );
  });

  it('should call storefront.mutate with correct parameters for delivery', async () => {
    const storefront = {
      mutate: vi.fn().mockResolvedValue({
        cartBuyerIdentityUpdate: {
          cart: {id: 'cart-id'},
          userErrors: [],
        },
      }),
    } as any;

    await updateCartDeliveryPreference(storefront, 'cart-id', 'delivery');

    expect(storefront.mutate).toHaveBeenCalledWith(
      expect.stringContaining('mutation CartBuyerIdentityUpdate'),
      expect.objectContaining({
        variables: {
          cartId: 'cart-id',
          buyerIdentity: {
            preferences: {
              delivery: {
                deliveryMethod: ['SHIPPING'],
              },
            },
          },
        },
      }),
    );
  });
});
