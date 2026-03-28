import {SITE} from '~/lib/config/site';

export const ORDER_COOKIE_NAME = `${SITE.branding.keyPrefix}_order` as const;

export {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';
export type {AvailabilityOverride} from '~/lib/availability/rules';
export {
  getCutoffWindowForTags,
  getNextAvailableDateForTags,
  isProductAvailable,
  resolveAvailabilityRules,
} from '~/lib/availability/rules';
