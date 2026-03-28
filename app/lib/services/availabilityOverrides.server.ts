import type {Storefront} from '@shopify/hydrogen';
import {formatInTimeZone} from 'date-fns-tz';
import type {AvailabilityOverride} from '~/lib/constants/order';
import {ORDER_DEFAULTS} from '~/lib/constants/order';
import {getFreshTargetTags} from '~/lib/utils/freshTagDetection';
import {logger} from '~/lib/utils/logger.server';

/**
 * Valid rule types for date_rule metaobjects
 */
const RULE_TYPES = {
  STORE_CLOSED: 'STORE_CLOSED',
  NO_FRESH_ROAST: 'NO_FRESH_ROAST',
  EXTRA_FRESH_ROAST: 'EXTRA_FRESH_ROAST',
} as const;

const availabilityOverridesCache = new WeakMap<
  Storefront,
  Promise<AvailabilityOverride[]>
>();

/**
 * GraphQL query to fetch date_rule metaobjects.
 * Note: Storefront API doesn't support query filtering, so we filter in JS.
 */
const DATE_RULES_QUERY = `#graphql
  query GetDateRules {
    metaobjects(first: 100, type: "date_rule") {
      nodes {
        id
        date: field(key: "date") { value }
        ruleType: field(key: "rule_type") { value }
        description: field(key: "description") { value }
      }
    }
  }
` as const;

/**
 * Shape of a date_rule metaobject node from GraphQL
 */
interface DateRuleNode {
  id: string;
  date?: {value: string | null} | null;
  ruleType?: {value: string | null} | null;
  description?: {value: string | null} | null;
}

/**
 * Transform a raw metaobject node into an AvailabilityOverride.
 * Returns null for invalid or unrecognized rule types.
 */
function transformDateRule(node: DateRuleNode): AvailabilityOverride | null {
  const date = node.date?.value;
  const ruleType = node.ruleType?.value;

  if (!date || !ruleType) {
    return null;
  }

  switch (ruleType) {
    case RULE_TYPES.STORE_CLOSED:
      // No targetTags = applies to ALL products (global blackout)
      return {date, type: 'blackout'};

    case RULE_TYPES.NO_FRESH_ROAST:
      // Blackout for fresh products only (seasonal uses standard availability)
      return {date, type: 'blackout', targetTags: getFreshTargetTags()};

    case RULE_TYPES.EXTRA_FRESH_ROAST:
      // Whitelist for fresh products on normally closed days (seasonal uses standard availability)
      return {date, type: 'whitelist', targetTags: getFreshTargetTags()};

    default:
      logger.warn(`[availabilityOverrides] Unknown rule_type: ${ruleType}`);
      return null;
  }
}

/**
 * Get today's date in YYYY-MM-DD format for filtering.
 * Uses store timezone for consistency with client-side date handling.
 */
function getTodayDateString(): string {
  return formatInTimeZone(new Date(), ORDER_DEFAULTS.timeZone, 'yyyy-MM-dd');
}

/**
 * Check if a date string is today or in the future
 */
function isDateTodayOrFuture(dateStr: string, todayStr: string): boolean {
  return dateStr >= todayStr;
}

/**
 * Fetch availability overrides from Shopify metaobjects.
 * Returns date rules for today and future dates.
 *
 * Uses CacheLong() since date rules are configured in advance and rarely change.
 * Falls back to empty array on error to prevent checkout failures.
 */
export async function getAvailabilityOverrides(
  storefront: Storefront,
): Promise<AvailabilityOverride[]> {
  const cached = availabilityOverridesCache.get(storefront);
  if (cached) {
    return cached;
  }

  const promise = (async () => {
    try {
      const {metaobjects} = await storefront.query(DATE_RULES_QUERY, {
        cache: storefront.CacheLong(),
      });

      if (!metaobjects?.nodes) {
        return [];
      }

      const todayDate = getTodayDateString();
      const nodes = metaobjects.nodes as DateRuleNode[];

      const metaobjectOverrides = nodes
        .filter((node) => {
          const date = node.date?.value;
          return date && isDateTodayOrFuture(date, todayDate);
        })
        .map(transformDateRule)
        .filter(
          (override): override is AvailabilityOverride => override !== null,
        );

      return metaobjectOverrides;
    } catch (error) {
      logger.error(
        '[availabilityOverrides] Failed to fetch date rules:',
        error,
      );
      // Fail gracefully - don't break checkout if metaobjects query fails
      return [];
    }
  })();

  availabilityOverridesCache.set(storefront, promise);
  return promise;
}
