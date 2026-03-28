import {SITE} from '~/lib/config/site';

/**
 * Social media URLs sourced from site config
 */
export const SOCIAL_URLS = {
  INSTAGRAM: SITE.social.instagram,
  FACEBOOK: SITE.social.facebook,
  TIKTOK: SITE.social.tiktok,
} as const;
