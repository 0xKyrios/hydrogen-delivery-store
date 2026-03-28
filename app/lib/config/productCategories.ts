export const PRODUCT_CATEGORY_ORDER = [
  'seasonal',
  'featured',
  'standard',
  'limited',
  'accessories',
  'default',
] as const;

export type ProductCategoryKey = (typeof PRODUCT_CATEGORY_ORDER)[number];

export type ProductCategoryConfig = {
  key: ProductCategoryKey;
  title: string;
  subtitle: string;
  navLabel: string;
  order: number;
  showInNavigation: boolean;
};

/**
 * Product category configurations
 * Customize these for your store's product organization
 */
export const PRODUCT_CATEGORY_CONFIGS: Record<
  ProductCategoryKey,
  ProductCategoryConfig
> = {
  seasonal: {
    key: 'seasonal',
    title: 'Seasonal Collection',
    subtitle: 'Limited time offerings',
    navLabel: 'Seasonal',
    order: 1,
    showInNavigation: true,
  },
  featured: {
    key: 'featured',
    title: 'Featured Products',
    subtitle: 'Customer favorites',
    navLabel: 'Featured',
    order: 2,
    showInNavigation: true,
  },
  standard: {
    key: 'standard',
    title: 'Standard Collection',
    subtitle: 'Available daily',
    navLabel: 'Standard',
    order: 3,
    showInNavigation: true,
  },
  limited: {
    key: 'limited',
    title: 'Limited Edition',
    subtitle: 'While supplies last',
    navLabel: 'Limited',
    order: 4,
    showInNavigation: true,
  },
  accessories: {
    key: 'accessories',
    title: 'Accessories',
    subtitle: 'Complementary items',
    navLabel: 'Accessories',
    order: 5,
    showInNavigation: true,
  },
  default: {
    key: 'default',
    title: 'Other Items',
    subtitle: 'Additional products',
    navLabel: 'Other',
    order: 6,
    showInNavigation: true,
  },
};

export const PRODUCT_CATEGORY_LIST = PRODUCT_CATEGORY_ORDER.map(
  (key) => PRODUCT_CATEGORY_CONFIGS[key],
);
