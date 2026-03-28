import type {NavFeaturedArticleFragment} from 'storefrontapi.generated';
import {
  PRODUCT_CATEGORY_ORDER,
  PRODUCT_CATEGORY_CONFIGS,
} from '~/lib/config/productCategories';

export interface NavigationItem {
  href?: string;
  label: string;
  children?: NavigationItem[];
  separatorAbove?: boolean;
}

// Generate shop category children from product categories config
const shopCategoryChildren: NavigationItem[] = PRODUCT_CATEGORY_ORDER.map(
  (key) => PRODUCT_CATEGORY_CONFIGS[key],
)
  .filter((category) => category.showInNavigation)
  .map((category) => ({
    href: `/products#${category.key}`,
    label: category.navLabel,
  }));

export const makeSubmenuId = (value: string): string =>
  `${
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'submenu'
  }-submenu`;

/**
 * Check if ecommerce specific navigation should be hidden.
 * Supports multiple env naming conventions used across the migration.
 */
export function isEcommerceHidden(): boolean {
  const env = import.meta.env as Record<string, string | undefined>;
  const flag =
    env.PUBLIC_HIDE_ECOMMERCE ??
    env.VITE_HIDE_ECOMMERCE ??
    env.NEXT_PUBLIC_HIDE_ECOMMERCE;

  return flag === 'true';
}

/** Tag used to mark articles as featured in navigation. */
export const NAV_FEATURED_TAG = 'nav-featured' as const;

const HAPPENINGS_MORE_ITEM: NavigationItem = {
  href: '/happenings',
  label: 'More',
  separatorAbove: true,
};

/**
 * Build Happenings children from featured articles.
 * Filters articles by the nav-featured tag and appends the fixed "More" link.
 * Note: Articles are already sorted by publishedAt descending from the GraphQL query.
 */
export function buildHappeningsChildren(
  articles: NavFeaturedArticleFragment[] | null | undefined,
): NavigationItem[] {
  const navItems: NavigationItem[] = (articles ?? [])
    .filter((article) => article.tags.includes(NAV_FEATURED_TAG))
    .map((article) => ({
      href: `/happenings/${article.handle}`,
      label: article.title,
    }));

  if (navItems.length === 0) {
    return [
      {href: HAPPENINGS_MORE_ITEM.href, label: HAPPENINGS_MORE_ITEM.label},
    ];
  }

  return [...navItems, HAPPENINGS_MORE_ITEM];
}

const BASE_NAVIGATION_ITEMS: NavigationItem[] = [
  {
    href: '/products',
    label: 'Shop',
    children: shopCategoryChildren,
  },
  {
    label: 'About',
    children: [
      {href: '/about', label: 'Our Story'},
      {href: '/process', label: 'The Process'},
    ],
  },
  // {href: '/general/reviews', label: 'Reviews'},
  {
    label: 'Happenings',
    children: [
      {href: HAPPENINGS_MORE_ITEM.href, label: HAPPENINGS_MORE_ITEM.label},
    ],
  },
  {
    label: 'Help & Info',
    children: [
      // {label: 'Delivery & Pickup [pending content]'},
      {
        href: '/faq/reheating-information',
        label: 'Storage & Reheating',
      },
      // {label: 'Corporate & Bulk [pending content]'},
      {href: '/faq/general', label: 'FAQ'},
    ],
  },
];

// Filter navigation items based on ecommerce visibility
const filterNavigationItems = (items: NavigationItem[]): NavigationItem[] => {
  return items.filter((item) => {
    if (isEcommerceHidden() && item.href === '/products') {
      return false;
    }
    return true;
  });
};

export function buildNavigationWithFeaturedHappenings(
  featuredArticles: NavFeaturedArticleFragment[] | null | undefined,
): NavigationItem[] {
  const filteredItems = filterNavigationItems(BASE_NAVIGATION_ITEMS);

  return filteredItems.map((item) => {
    if (item.label === 'Happenings') {
      return {
        ...item,
        children: buildHappeningsChildren(featuredArticles),
      };
    }
    return item;
  });
}

export const NAVIGATION_ITEMS: NavigationItem[] = filterNavigationItems(
  BASE_NAVIGATION_ITEMS,
);

export const DESKTOP_NAVIGATION: NavigationItem[] = NAVIGATION_ITEMS;
