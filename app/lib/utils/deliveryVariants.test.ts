import {describe, it, expect, vi} from 'vitest';
import {
  fetchDeliveryVariants,
  getDeliveryVariantForDate,
  isDeliveryDateFull,
  getDeliverySurcharge,
  type DeliveryVariantMap,
} from './deliveryVariants';

describe('deliveryVariants', () => {
  describe('fetchDeliveryVariants', () => {
    it('fetches and maps variants correctly', async () => {
      const mockStorefront = {
        query: vi.fn().mockResolvedValue({
          product: {
            variants: {
              nodes: [
                {
                  id: 'gid://shopify/ProductVariant/1',
                  sku: 'METHOD-DELIVERY',
                  availableForSale: true,
                  price: {amount: '0.0', currencyCode: 'SGD'},
                  selectedOptions: [{name: 'Date', value: 'Default'}],
                },
                {
                  id: 'gid://shopify/ProductVariant/2',
                  sku: 'METHOD-DELIVERY-2026-02-14',
                  availableForSale: true,
                  price: {amount: '8.0', currencyCode: 'SGD'},
                  selectedOptions: [{name: 'Date', value: '2026-02-14'}],
                },
                {
                  id: 'gid://shopify/ProductVariant/3',
                  sku: 'METHOD-DELIVERY-FULL',
                  availableForSale: false,
                  price: {amount: '15.0', currencyCode: 'SGD'},
                  selectedOptions: [{name: 'Date', value: '2026-02-16'}],
                },
              ],
            },
          },
        }),
        CacheShort: vi.fn(),
      };

      const map = await fetchDeliveryVariants(mockStorefront as any);

      expect(map).toEqual({
        default: {
          variantId: 'gid://shopify/ProductVariant/1',
          sku: 'METHOD-DELIVERY',
          availableForSale: true,
          price: 0,
          currencyCode: 'SGD',
        },
        '2026-02-14': {
          variantId: 'gid://shopify/ProductVariant/2',
          sku: 'METHOD-DELIVERY-2026-02-14',
          availableForSale: true,
          price: 8,
          currencyCode: 'SGD',
          date: '2026-02-14',
        },
        '2026-02-16': {
          variantId: 'gid://shopify/ProductVariant/3',
          sku: 'METHOD-DELIVERY-FULL',
          availableForSale: false,
          price: 15,
          currencyCode: 'SGD',
          date: '2026-02-16',
        },
      });
    });

    it('returns empty object on error', async () => {
      const mockStorefront = {
        query: vi.fn().mockRejectedValue(new Error('Network error')),
        CacheShort: vi.fn(),
      };

      const map = await fetchDeliveryVariants(mockStorefront as any);
      expect(map).toEqual({});
    });
  });

  describe('helpers', () => {
    const mockMap: DeliveryVariantMap = {
      default: {
        variantId: 'default-id',
        sku: 'default',
        availableForSale: true,
        price: 0,
        currencyCode: 'SGD',
      },
      '2026-02-14': {
        variantId: 'v-14',
        sku: '14',
        availableForSale: true,
        price: 8,
        currencyCode: 'SGD',
        date: '2026-02-14',
      },
      '2026-02-16': {
        variantId: 'v-16',
        sku: '16',
        availableForSale: false, // Sold out
        price: 15,
        currencyCode: 'SGD',
        date: '2026-02-16',
      },
    };

    describe('getDeliveryVariantForDate', () => {
      it('returns override variant if exists and available', () => {
        const result = getDeliveryVariantForDate('2026-02-14', mockMap);
        expect(result?.variantId).toBe('v-14');
      });

      it('returns override variant even if unavailable (sold out)', () => {
        const result = getDeliveryVariantForDate('2026-02-16', mockMap);
        expect(result?.variantId).toBe('v-16');
      });

      it('returns default variant if no override exists', () => {
        const result = getDeliveryVariantForDate('2026-02-20', mockMap);
        expect(result?.variantId).toBe('default-id');
      });
    });

    describe('isDeliveryDateFull', () => {
      it('returns false for date with available override', () => {
        expect(isDeliveryDateFull('2026-02-14', mockMap)).toBe(false);
      });

      it('returns true for date with sold-out override', () => {
        expect(isDeliveryDateFull('2026-02-16', mockMap)).toBe(true);
      });

      it('returns false for date with no override', () => {
        expect(isDeliveryDateFull('2026-02-20', mockMap)).toBe(false);
      });
    });

    describe('getDeliverySurcharge', () => {
      it('returns correct surcharge', () => {
        expect(getDeliverySurcharge('2026-02-14', mockMap)).toBe(8);
      });

      it('returns 0 for normal date', () => {
        expect(getDeliverySurcharge('2026-02-20', mockMap)).toBe(0);
      });
    });
  });
});
