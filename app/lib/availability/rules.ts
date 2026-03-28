import {addDays, parseISO, startOfDay} from 'date-fns';
import {formatInTimeZone, toZonedTime} from 'date-fns-tz';
import type {AvailabilityReason, CutoffWindow} from '~/lib/types/order';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {
  isFreshProduct,
  normalizeTags,
  isFreshProductTag,
} from '~/lib/utils/freshTagDetection';
import {
  getDayOfWeekInTimezone,
  isDateAfterCutoff,
} from '~/lib/utils/dateValidation';
import {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';
import {
  getSeasonalProductStatus,
  isSeasonalProduct,
} from '~/lib/utils/seasonalDates';

export type AvailabilityOverride = {
  date: string;
  type: 'whitelist' | 'blackout';
  targetTags?: string[];
};

function findOverride(
  tags: Array<string | null | undefined>,
  date: string,
  overrides: AvailabilityOverride[],
): AvailabilityOverride | undefined {
  if (overrides.length === 0) return undefined;
  const normalizedTags = normalizeTags(tags);
  return overrides.find((override) => {
    if (override.date !== date) return false;
    if (!override.targetTags?.length) return true;

    const productIsFresh = isFreshProduct(tags);
    const overrideTargetsFresh = override.targetTags.some(isFreshProductTag);

    if (overrideTargetsFresh && productIsFresh) {
      return true;
    }

    return normalizedTags.some((productTag) =>
      override.targetTags?.some(
        (overrideTag) => productTag === overrideTag.toLowerCase(),
      ),
    );
  });
}

export function resolveAvailabilityRules(
  tags: Array<string | null | undefined>,
  date: string,
  overrides: AvailabilityOverride[] = [],
  seasonalEvent?: SeasonalEvent | null,
  productType?: string | null,
): {allowed: boolean; reason?: AvailabilityReason} {
  const globalBlackout = overrides.find(
    (override) =>
      override.date === date &&
      override.type === 'blackout' &&
      !override.targetTags?.length,
  );
  if (globalBlackout) {
    return {allowed: false, reason: 'blackout'};
  }

  if (seasonalEvent) {
    const seasonalStatus = getSeasonalProductStatus(
      tags,
      date,
      seasonalEvent,
      productType,
    );
    if (!seasonalStatus.allowed) {
      return {allowed: false, reason: seasonalStatus.reason};
    }
  }

  const targetedOverride = findOverride(tags, date, overrides);
  if (targetedOverride) {
    return {
      allowed: targetedOverride.type === 'whitelist',
      reason: targetedOverride.type === 'blackout' ? 'blackout' : undefined,
    };
  }

  if (isFreshProduct(tags)) {
    const deliveryDay = getDayOfWeekInTimezone(date, ORDER_DEFAULTS.timeZone);
    if (!ORDER_DEFAULTS.freshRoastDays.includes(deliveryDay)) {
      return {allowed: false, reason: 'weekday'};
    }
  }

  return {allowed: true};
}

export function isProductAvailable(
  tags: Array<string | null | undefined>,
  date: string,
  overrides: AvailabilityOverride[] = [],
  now: Date = new Date(),
  seasonalEvent?: SeasonalEvent | null,
  productType?: string | null,
): boolean {
  const rulesResult = resolveAvailabilityRules(
    tags,
    date,
    overrides,
    seasonalEvent,
    productType,
  );
  if (!rulesResult.allowed) return false;

  const cutoffWindow = getCutoffWindowForTags(tags);
  return isDateAfterCutoff(date, now, cutoffWindow, ORDER_DEFAULTS.timeZone);
}

export interface NextAvailableDateOptions {
  fromDate: Date;
  tags: Array<string | null | undefined>;
  overrides?: AvailabilityOverride[];
  blackoutDates?: Set<string>;
  timezone?: string;
  now?: Date;
  maxDays?: number;
  seasonalEvent?: SeasonalEvent | null;
  productType?: string | null;
}

export function getNextAvailableDateForTags({
  fromDate,
  tags,
  overrides = [],
  blackoutDates,
  timezone = ORDER_DEFAULTS.timeZone,
  now = new Date(),
  maxDays = 60,
  seasonalEvent,
  productType,
}: NextAvailableDateOptions): string | undefined {
  const blackoutSet = blackoutDates ?? new Set<string>();
  const todayKey = formatInTimeZone(now, timezone, 'yyyy-MM-dd');
  const fromKey = formatInTimeZone(fromDate, timezone, 'yyyy-MM-dd');
  const baseKey = fromKey < todayKey ? todayKey : fromKey;
  const baseDate = toZonedTime(startOfDay(parseISO(baseKey)), timezone);

  let candidate = addDays(baseDate, 1);

  for (let i = 0; i < maxDays; i += 1) {
    const dateKey = formatInTimeZone(candidate, timezone, 'yyyy-MM-dd');

    if (blackoutSet.has(dateKey)) {
      candidate = addDays(candidate, 1);
      continue;
    }

    const rulesResult = resolveAvailabilityRules(
      tags,
      dateKey,
      overrides,
      seasonalEvent,
      productType,
    );
    if (!rulesResult.allowed) {
      candidate = addDays(candidate, 1);
      continue;
    }

    const cutoffWindow = getCutoffWindowForTags(tags);
    if (!isDateAfterCutoff(dateKey, now, cutoffWindow, timezone)) {
      candidate = addDays(candidate, 1);
      continue;
    }

    return dateKey;
  }

  return undefined;
}

export function getCutoffWindowForTags(
  tags: Array<string | null | undefined> = [],
): CutoffWindow {
  if (isFreshProduct(tags) || isSeasonalProduct(tags)) {
    return ORDER_DEFAULTS.cutoffs.fresh;
  }

  return ORDER_DEFAULTS.cutoffs.standard;
}
