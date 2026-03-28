import type {NavigationItem} from './types';
import {
  PRODUCT_CATEGORY_CONFIGS,
  PRODUCT_CATEGORY_ORDER,
} from '~/lib/config/productCategories';

export const NAVIGATION_ITEMS: NavigationItem[] = [
  ...PRODUCT_CATEGORY_ORDER.map((key) => PRODUCT_CATEGORY_CONFIGS[key])
    .filter((category) => category.showInNavigation)
    .map((category) => ({
      id: category.key,
      label: category.navLabel,
      anchor: `#${category.key}`,
      order: category.order,
    })),
];

export const NAVIGATION_CONFIG = {
  desktop: {
    width: '200px',
    breakpoint: 1024, // lg breakpoint
    sidebarOffset: 128, // Desktop sidebar top offset in pixels
    viewportThreshold: 0.5, // 50% of viewport height for desktop alignment (middle of screen)
  },
  mobile: {
    height: '60px',
    breakpoint: 1024, // lg breakpoint
    viewportThreshold: 0.5, // 50% of viewport height for mobile alignment (middle of screen)
  },
  scroll: {
    threshold: 0,
  },
} as const;
