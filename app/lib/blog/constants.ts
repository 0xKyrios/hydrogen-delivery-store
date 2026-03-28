/**
 * Shared blog constants and configuration
 */

import {SITE} from '~/lib/config/site';

interface BlogHeroConfig {
  eyebrow: string;
  title: string;
  description: string;
  emptyState: string;
}

interface ActiveBlogConfig {
  categoryPath: string;
  fallbackTitle: string;
  fallbackDescription: string;
  hero: BlogHeroConfig;
}

interface LegacyBlogConfig {
  categoryPath: string;
  fallbackTitle: string;
  fallbackDescription: string;
  redirectTarget: ActiveBlogHandle;
}

export type ActiveBlogHandle = 'general' | 'faq' | 'happenings';

const activeConfigs = {
  general: {
    categoryPath: '/general',
    fallbackTitle: `Guides & Stories | ${SITE.name}`,
    fallbackDescription:
      'Explore our food guides, serving tips, reheating advice, and brand stories.',
    hero: {
      eyebrow: 'Our Journal',
      title: 'Guides, Stories & Updates',
      description:
        'Browse our guides, kitchen notes, and brand updates with practical tips for ordering, serving, and enjoying our products.',
      emptyState:
        'Fresh guides and stories are on the way. Check back soon for the latest updates.',
    },
  },
  faq: {
    categoryPath: '/faq',
    fallbackTitle: `FAQ | Orders, Delivery & Reheating | ${SITE.name}`,
    fallbackDescription:
      'Get quick answers about ordering, delivery, pickup, storage, reheating, and product information.',
    hero: {
      eyebrow: 'Help & Info',
      title: 'Questions, Answered Clearly',
      description:
        'Find quick answers on ordering, delivery, pickup, storage, reheating, and everything else you may need to know.',
      emptyState:
        'Helpful answers are on the way. Check back soon for the latest FAQs.',
    },
  },
  happenings: {
    categoryPath: '/happenings',
    fallbackTitle: `Events & Collaborations | ${SITE.name}`,
    fallbackDescription:
      'See our pop-ups, collaborations, markets, launches, and special appearances.',
    hero: {
      eyebrow: 'Our Journal',
      title: 'Happenings',
      description:
        'Keep up with our pop-ups, collaborations, launches, and special events.',
      emptyState:
        'Fresh stories are on the way. Check back soon for the latest Happenings.',
    },
  },
} as const satisfies Record<ActiveBlogHandle, ActiveBlogConfig>;

export const BLOG_CONFIGS = {
  ...activeConfigs,
  // Legacy: redirects to /general
  news: {
    categoryPath: '/news',
    fallbackTitle: `News | ${SITE.name}`,
    fallbackDescription: 'News and announcements.',
    redirectTarget: 'general' as const,
  } satisfies LegacyBlogConfig,
};

export type BlogHandle = keyof typeof BLOG_CONFIGS;

export const DEFAULT_PAGE_SIZE = 4;

/**
 * Blog handle used for featured articles in the navigation dropdown.
 * Articles from this blog with the 'nav-featured' tag appear in the main nav.
 */
export const FEATURED_NAV_BLOG_HANDLE: ActiveBlogHandle = 'happenings';
