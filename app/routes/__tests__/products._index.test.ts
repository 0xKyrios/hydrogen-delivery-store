import {describe, it, expect} from 'vitest';
import {groupProductsByExperience} from '../products._index';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import type {EnrichedProduct} from '~/lib/types/product';

// Mock seasonal event
const mockSeasonalEvent: SeasonalEvent = {
  id: 'gid://shopify/Metaobject/123',
  name: 'CNY 2026',
  sectionTitle: 'Lunar New Year Specials',
  collectionHandle: 'cny-2026-specials',
  collectionId: 'gid://shopify/Collection/456',
  visibilityStart: '2026-01-15',
  visibilityEnd: '2026-02-05',
  activeDates: ['2026-01-25', '2026-01-26', '2026-02-01'],
  seasonalOnlyDates: [],
  description: 'Special items for CNY',
};

// Helper to create mock products with minimal required fields
function createMockProduct(overrides: {
  id: string;
  title: string;
  handle: string;
  tags?: string[];
  productType?: string;
}): EnrichedProduct {
  return {
    tags: overrides.tags ?? [],
    productType: overrides.productType ?? '',
    description: null,
    shortDescription: null,
    vendor: '',
    encodedVariantExistence: null,
    encodedVariantAvailability: null,
    featuredImage: null,
    priceRange: {
      minVariantPrice: {amount: '0', currencyCode: 'SGD'},
      maxVariantPrice: {amount: '0', currencyCode: 'SGD'},
    },
    options: [],
    selectedOrFirstAvailableVariant: null,
    adjacentVariants: [],
    addonProducts: null,
    complimentaryAddons: null,
    preset: {
      type: 'default',
      priority: 0,
    },
    ...overrides,
  } as unknown as EnrichedProduct;
}

describe('groupProductsByExperience', () => {
  describe('seasonal product filtering', () => {
    it('includes seasonal product when in active collection', () => {
      const seasonalProduct = createMockProduct({
        id: 'gid://shopify/Product/1',
        title: 'CNY Roast',
        handle: 'cny-roast',
        tags: ['seasonal', 'roast'],
      });

      const seasonalProductIds = new Set(['gid://shopify/Product/1']);

      const groups = groupProductsByExperience(
        [seasonalProduct],
        mockSeasonalEvent,
        seasonalProductIds,
      );

      const seasonalGroup = groups.find((g) => g.key === 'seasonal');
      expect(seasonalGroup).toBeDefined();
      expect(seasonalGroup?.products).toHaveLength(1);
      expect(seasonalGroup?.products[0].id).toBe('gid://shopify/Product/1');
    });

    it('excludes seasonal product when NOT in active collection', () => {
      const seasonalProduct = createMockProduct({
        id: 'gid://shopify/Product/2',
        title: 'Valentines Roast',
        handle: 'valentines-roast',
        tags: ['seasonal', 'roast'],
      });

      // Product ID not in the set
      const seasonalProductIds = new Set(['gid://shopify/Product/1']);

      const groups = groupProductsByExperience(
        [seasonalProduct],
        mockSeasonalEvent,
        seasonalProductIds,
      );

      // Should not appear in any group
      const allProducts = groups.flatMap((g) => g.products);
      expect(allProducts).toHaveLength(0);
    });

    it('excludes all seasonal products when no event is active', () => {
      const seasonalProduct = createMockProduct({
        id: 'gid://shopify/Product/1',
        title: 'CNY Roast',
        handle: 'cny-roast',
        tags: ['seasonal'],
      });

      const groups = groupProductsByExperience(
        [seasonalProduct],
        null, // No active event
        new Set(), // Empty set
      );

      const allProducts = groups.flatMap((g) => g.products);
      expect(allProducts).toHaveLength(0);
    });

    it('uses event sectionTitle for seasonal group', () => {
      const seasonalProduct = createMockProduct({
        id: 'gid://shopify/Product/1',
        title: 'CNY Roast',
        handle: 'cny-roast',
        tags: ['seasonal'],
      });

      const seasonalProductIds = new Set(['gid://shopify/Product/1']);

      const groups = groupProductsByExperience(
        [seasonalProduct],
        mockSeasonalEvent,
        seasonalProductIds,
      );

      const seasonalGroup = groups.find((g) => g.key === 'seasonal');
      expect(seasonalGroup?.title).toBe('Lunar New Year Specials');
    });
  });

  describe('non-seasonal product categorization', () => {
    it('categorizes standard products correctly', () => {
      const standardProduct = createMockProduct({
        id: 'gid://shopify/Product/10',
        title: 'Standard Product',
        handle: 'standard-product',
        tags: ['standard', 'product'],
      });

      const groups = groupProductsByExperience(
        [standardProduct],
        null,
        new Set(),
      );

      const standardGroup = groups.find((g) => g.key === 'standard');
      expect(standardGroup).toBeDefined();
      expect(standardGroup?.products).toHaveLength(1);
    });

    it('categorizes limited products correctly', () => {
      const limitedProduct = createMockProduct({
        id: 'gid://shopify/Product/11',
        title: 'Limited Item',
        handle: 'limited-item',
        tags: ['limited'],
      });

      const groups = groupProductsByExperience(
        [limitedProduct],
        null,
        new Set(),
      );

      const limitedGroup = groups.find((g) => g.key === 'limited');
      expect(limitedGroup).toBeDefined();
      expect(limitedGroup?.products).toHaveLength(1);
    });

    it('categorizes accessories products correctly', () => {
      const accessoryProduct = createMockProduct({
        id: 'gid://shopify/Product/12',
        title: 'Accessory Item',
        handle: 'accessory-item',
        tags: ['accessories'],
      });

      const groups = groupProductsByExperience(
        [accessoryProduct],
        null,
        new Set(),
      );

      const accessoriesGroup = groups.find((g) => g.key === 'accessories');
      expect(accessoriesGroup).toBeDefined();
      expect(accessoriesGroup?.products).toHaveLength(1);
    });

    it('includes non-seasonal products during active seasonal event', () => {
      const standardProduct = createMockProduct({
        id: 'gid://shopify/Product/10',
        title: 'Standard Product',
        handle: 'standard-product',
        tags: ['standard'],
      });

      const groups = groupProductsByExperience(
        [standardProduct],
        mockSeasonalEvent,
        new Set(),
      );

      const standardGroup = groups.find((g) => g.key === 'standard');
      expect(standardGroup).toBeDefined();
      expect(standardGroup?.products).toHaveLength(1);
    });
  });

  describe('empty groups filtering', () => {
    it('does not return empty groups', () => {
      const standardProduct = createMockProduct({
        id: 'gid://shopify/Product/10',
        title: 'Standard Product',
        handle: 'standard-product',
        tags: ['standard'],
      });

      const groups = groupProductsByExperience(
        [standardProduct],
        null,
        new Set(),
      );

      // Should only have 'standard' group, not seasonal/limited/accessories/default
      expect(groups).toHaveLength(1);
      expect(groups[0].key).toBe('standard');
    });
  });

  describe('mixed products', () => {
    it('correctly groups mixed products with active seasonal event', () => {
      const products = [
        createMockProduct({
          id: 'gid://shopify/Product/1',
          title: 'Seasonal Item',
          handle: 'seasonal-item',
          tags: ['seasonal'],
        }),
        createMockProduct({
          id: 'gid://shopify/Product/2',
          title: 'Other Seasonal',
          handle: 'other-seasonal',
          tags: ['seasonal'], // Not in collection
        }),
        createMockProduct({
          id: 'gid://shopify/Product/10',
          title: 'Standard Product',
          handle: 'standard-product',
          tags: ['standard'],
        }),
        createMockProduct({
          id: 'gid://shopify/Product/11',
          title: 'Limited Item',
          handle: 'limited-item',
          tags: ['limited'],
        }),
      ];

      // Only first seasonal product is in the collection
      const seasonalProductIds = new Set(['gid://shopify/Product/1']);

      const groups = groupProductsByExperience(
        products,
        mockSeasonalEvent,
        seasonalProductIds,
      );

      // Should have seasonal (1), standard (1), limited (1) groups
      expect(groups).toHaveLength(3);

      const seasonalGroup = groups.find((g) => g.key === 'seasonal');
      expect(seasonalGroup?.products).toHaveLength(1);
      expect(seasonalGroup?.products[0].title).toBe('Seasonal Item');

      const standardGroup = groups.find((g) => g.key === 'standard');
      expect(standardGroup?.products).toHaveLength(1);

      const limitedGroup = groups.find((g) => g.key === 'limited');
      expect(limitedGroup?.products).toHaveLength(1);
    });
  });
});
