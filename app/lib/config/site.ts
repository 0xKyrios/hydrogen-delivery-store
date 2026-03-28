/**
 * Centralized site/brand configuration.
 *
 * This is the single file to edit when rebranding or deploying a new store.
 * All identity, contact, social, i18n, and integration defaults live here.
 *
 * Sensitive/optional integrations (GTM, Sentry, Meta Pixel, API keys) are
 * controlled via environment variables — see `env.d.ts`.
 */

export interface SiteConfig {
  /** Display name used in titles, meta tags, and structured data */
  name: string;

  /** Canonical domain for SEO (e.g., "https://example.com") */
  canonicalDomain: string;

  /** Logo paths relative to the public/ directory */
  logos: {
    /** Primary logo (SEO, structured data, fallback social image) */
    primary: string;
    /** Horizontal layout variant (headers, blog publisher logo) */
    horizontal: string;
    /** Transparent / white-background variant (footer) */
    transparent: string;
  };

  /** Contact information displayed across the site */
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    whatsappUrl: string;
    address: string;
    businessHours: string;
    appointmentNote: string;
  };

  /** Social media profile URLs (empty string = hidden) */
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };

  /** i18n defaults passed to Shopify Storefront API */
  i18n: {
    language: string;
    country: string;
  };

  /** Regional settings */
  regional: {
    /** IANA timezone for fulfillment cutoff calculations */
    timezone: string;
  };

  /** Branding prefixes for CSS classes and storage keys */
  branding: {
    /** CSS class prefix (e.g., "store" -> "store-toast", "store-toast-success") */
    cssPrefix: string;
    /** Key prefix for cookies, localStorage, etc. */
    keyPrefix: string;
  };

  /** Shopify custom metafield configuration */
  metafields: {
    /** Custom product type key — distinct from Shopify's native `productType` */
    customProductType: string;
  };

  /** Shopify handles and configuration */
  shopify: {
    /** Product handles for anchor products (fulfillment method markers) */
    anchorProducts: {
      pickup: {
        handle: string;
        variantId: string;
      };
      delivery: {
        handle: string;
        variantId: string;
      };
    };
  };

  /** Optional integration backend URLs (empty = disabled) */
  integrations: {
    /** Newsletter subscription backend URL */
    newsletterBackendUrl: string;
  };
}

/**
 * Site configuration — edit this object to rebrand.
 */
export const SITE: SiteConfig = {
  name: 'Store',
  canonicalDomain: 'https://example.com',

  logos: {
    primary: '/logo.svg',
    horizontal: '/logo-horizontal.svg',
    transparent: '/logo-transparent.svg',
  },

  contact: {
    email: '',
    phone: '',
    whatsapp: '',
    whatsappUrl: '',
    address: '',
    businessHours: '',
    appointmentNote: '',
  },

  social: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },

  i18n: {
    language: 'EN',
    country: 'US',
  },

  regional: {
    timezone: 'UTC',
  },

  branding: {
    cssPrefix: 'store',
    keyPrefix: 'store',
  },

  metafields: {
    customProductType: 'custom_type',
  },

  shopify: {
    anchorProducts: {
      pickup: {
        handle: 'pick-up',
        variantId: '', // Configure: Shopify pickup product variant ID
      },
      delivery: {
        handle: 'delivery',
        variantId: '', // Dynamic: resolved at runtime based on delivery date
      },
    },
  },

  integrations: {
    newsletterBackendUrl: '',
  },
} as const;
