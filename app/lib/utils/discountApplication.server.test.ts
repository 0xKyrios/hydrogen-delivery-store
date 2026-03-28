import {describe, it, expect, vi} from 'vitest';
import {
  applyDiscountCodes,
  buildRedirectUrl,
} from './discountApplication.server';

describe('applyDiscountCodes', () => {
  it('updates existing cart with discount codes', async () => {
    const mockCart = {
      getCartId: vi.fn().mockReturnValue('cart-123'),
      create: vi.fn(),
      updateDiscountCodes: vi.fn().mockResolvedValue({
        cart: {
          id: 'cart-123',
          discountCodes: [
            {code: 'TEST10', applicable: true},
            {code: 'INVALID', applicable: false},
          ],
        },
      }),
      updateAttributes: vi.fn(),
    };

    const result = await applyDiscountCodes(mockCart as any, [
      'TEST10',
      'INVALID',
    ]);

    expect(mockCart.updateDiscountCodes).toHaveBeenCalledWith([
      'TEST10',
      'INVALID',
    ]);
    expect(result.cartId).toBe('cart-123');
    expect(result.success).toBe(false);
    expect(result.notApplicableCodes).toEqual(['INVALID']);
  });

  it('creates new cart if none exists', async () => {
    const mockCart = {
      getCartId: vi.fn().mockReturnValue(undefined),
      create: vi.fn().mockResolvedValue({
        cart: {
          id: 'new-cart-456',
          discountCodes: [{code: 'NEWCODE', applicable: true}],
        },
      }),
      updateDiscountCodes: vi.fn(),
      updateAttributes: vi.fn(),
    };

    const result = await applyDiscountCodes(mockCart as any, ['NEWCODE']);

    expect(mockCart.create).toHaveBeenCalledWith({discountCodes: ['NEWCODE']});
    expect(result.cartId).toBe('new-cart-456');
    expect(result.success).toBe(true);
    expect(result.notApplicableCodes).toEqual([]);
  });

  it('handles ref tracking', async () => {
    const mockCart = {
      getCartId: vi.fn().mockReturnValue('cart-123'),
      updateDiscountCodes: vi.fn().mockResolvedValue({cart: {id: 'cart-123'}}),
      updateAttributes: vi.fn(),
      create: vi.fn(),
    };

    await applyDiscountCodes(mockCart as any, ['CODE'], 'some-ref');

    expect(mockCart.updateAttributes).toHaveBeenCalledWith(
      [
        {key: 'ref', value: 'some-ref'},
        {key: 'discount_source', value: 'url_param'},
      ],
      {cartId: 'cart-123'},
    );
  });
});

describe('buildRedirectUrl', () => {
  it('appends params to path', () => {
    const params = new URLSearchParams({a: '1', b: '2'});
    expect(buildRedirectUrl('/path', params)).toBe('/path?a=1&b=2');
  });

  it('handles existing query params', () => {
    const params = new URLSearchParams({b: '2'});
    expect(buildRedirectUrl('/path?a=1', params)).toBe('/path?a=1&b=2');
  });

  it('prevents external redirects', () => {
    const params = new URLSearchParams();
    expect(buildRedirectUrl('https://google.com', params)).toBe('/');
    expect(buildRedirectUrl('//google.com', params)).toBe('/');
  });
});
