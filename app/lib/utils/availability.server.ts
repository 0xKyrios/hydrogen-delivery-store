import {isValid, parseISO, startOfDay} from 'date-fns';
import {formatInTimeZone, toZonedTime} from 'date-fns-tz';
import type {OrderSelection, ProductAvailability} from '~/lib/types/order';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {
  resolveAvailabilityRules,
  getCutoffWindowForTags,
  getNextAvailableDateForTags,
} from '~/lib/availability';
import {ORDER_DEFAULTS, type AvailabilityOverride} from '~/lib/constants/order';
import {isDateAfterCutoff} from './dateValidation';
import {logger} from '~/lib/utils/logger.server';

export function calculateAvailability(
  selection: OrderSelection,
  blackoutDates?: string[],
  productTags: string[] = [],
  overrides: AvailabilityOverride[] = [],
  seasonalEvent?: SeasonalEvent | null,
  productType?: string | null,
): ProductAvailability {
  if (!selection.date) {
    return {available: true};
  }

  const selectedDate = selection.date;
  const parsedDate = parseISO(selectedDate);
  if (!isValid(parsedDate)) {
    logger.error('Invalid selection date received for availability check');
    return {available: false, reason: 'invalid_date', selectedDate};
  }

  const timezone = ORDER_DEFAULTS.timeZone;
  let selectedUtc: Date;
  try {
    selectedUtc = toZonedTime(startOfDay(parsedDate), timezone);
  } catch (error) {
    logger.error('Failed to convert selection date to timezone', error);
    return {available: false, reason: 'system_error', selectedDate};
  }

  const dateKey = formatInTimeZone(selectedUtc, timezone, 'yyyy-MM-dd');
  const blackoutSet = new Set(blackoutDates ?? []);
  if (blackoutSet.has(dateKey)) {
    return {available: false, reason: 'blackout', selectedDate};
  }

  const now = new Date();
  // Ensure store-level blackouts are excluded from next-available suggestions.
  const getNextAvailableDate = () =>
    getNextAvailableDateForTags({
      fromDate: selectedUtc,
      tags: productTags,
      overrides,
      blackoutDates: blackoutSet,
      timezone,
      now,
      seasonalEvent,
      productType,
    });

  const ruleResult = resolveAvailabilityRules(
    productTags,
    dateKey,
    overrides,
    seasonalEvent,
    productType,
  );
  if (!ruleResult.allowed) {
    return {
      available: false,
      reason: ruleResult.reason ?? 'weekday',
      nextAvailableDate: getNextAvailableDate(),
      selectedDate,
    };
  }

  const cutoffWindow = getCutoffWindowForTags(productTags);
  if (!isDateAfterCutoff(dateKey, now, cutoffWindow, timezone)) {
    return {
      available: false,
      reason: 'cutoff_passed',
      nextAvailableDate: getNextAvailableDate(),
      selectedDate,
    };
  }

  return {available: true};
}
