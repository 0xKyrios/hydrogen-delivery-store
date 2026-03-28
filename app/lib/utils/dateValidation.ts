import {subDays, isBefore, addMonths, isAfter} from 'date-fns';
import {formatInTimeZone, fromZonedTime} from 'date-fns-tz';
import type {CutoffWindow} from '~/lib/types/order';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';
import {isSeasonalOnlyDate} from '~/lib/utils/seasonalDates';
import {
  formatDisplayDateWithWeekday,
  parseDateOnlyUtc,
  toLocalDateString,
} from '~/lib/utils/dateFormatting';

function padTime(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Get cutoff time for a delivery date based on provided cutoff window
 * Uses timezone-aware calculation
 *
 * @param deliveryDate - The delivery date to calculate cutoff for (defaults to today)
 * @param cutoff - Cutoff window config
 * @param timezone - Timezone identifier
 * @returns Cutoff time = (deliveryDate - X days) at specified hour:minute in timezone
 */
export function getCutoffTime(
  deliveryDate: Date = new Date(),
  cutoff: CutoffWindow = ORDER_DEFAULTS.cutoffs.standard,
  timezone: string = ORDER_DEFAULTS.timeZone,
): Date {
  const deliveryDateKey = formatInTimeZone(
    deliveryDate,
    timezone,
    'yyyy-MM-dd',
  );
  const cutoffDate = subDays(
    parseDateOnlyUtc(deliveryDateKey),
    cutoff.daysBefore,
  );
  const cutoffDateKey = cutoffDate.toISOString().slice(0, 10);

  return fromZonedTime(
    `${cutoffDateKey}T${padTime(cutoff.hour)}:${padTime(cutoff.minute)}:00`,
    timezone,
  );
}

/**
 * Check if a delivery date is still available (current time hasn't passed its cutoff)
 *
 * @param dateStr - Delivery date string in YYYY-MM-DD format
 * @param now - Current date for validation (defaults to now)
 * @returns true if date is still available for ordering, false if cutoff has passed
 */
export function isDateAfterCutoff(
  dateStr: string,
  now: Date = new Date(),
  cutoff: CutoffWindow = ORDER_DEFAULTS.cutoffs.standard,
  timezone: string = ORDER_DEFAULTS.timeZone,
): boolean {
  const deliveryDate = parseDateOnlyUtc(dateStr);
  if (Number.isNaN(deliveryDate.getTime())) return false;
  const cutoffDateTime = getCutoffTime(deliveryDate, cutoff, timezone);
  return isBefore(now, cutoffDateTime);
}

/**
 * Check if a date should be disabled
 * Used by Calendar component
 *
 * A date is disabled if:
 * 1. Current time is past its cutoff
 * 2. Store is closed on that date (via override)
 */
export function isDateDisabled(
  date: Date,
  cutoff: CutoffWindow = ORDER_DEFAULTS.cutoffs.standard,
  timezone: string = ORDER_DEFAULTS.timeZone,
  overrides: DateOverride[] = [],
  now: Date = new Date(),
): boolean {
  const dateStr = toLocalDateString(date);

  const maxDate = addMonths(new Date(), ORDER_DEFAULTS.maxOrderAheadMonths);
  if (isAfter(date, maxDate)) return true;

  const isStoreClosed = overrides.some(
    (o) => o.date === dateStr && o.type === 'blackout' && !o.targetTags?.length,
  );
  if (isStoreClosed) return true;

  return !isDateAfterCutoff(dateStr, now, cutoff, timezone);
}

export function formatOrderDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  return formatDisplayDateWithWeekday(parseDateOnlyUtc(dateStr));
}

/**
 * Get the day of week (0=Sunday, 6=Saturday) for a date string in a specific timezone.
 * This ensures consistent weekday calculation regardless of server/client local timezone.
 */
export function getDayOfWeekInTimezone(
  dateStr: string,
  timezone: string = ORDER_DEFAULTS.timeZone,
): number {
  const parsedDate = parseDateOnlyUtc(dateStr);
  if (Number.isNaN(parsedDate.getTime())) {
    return Number.NaN;
  }

  const zonedNoon = fromZonedTime(`${dateStr}T12:00:00`, timezone);
  if (Number.isNaN(zonedNoon.getTime())) {
    return Number.NaN;
  }

  const isoDay = Number(formatInTimeZone(zonedNoon, timezone, 'i'));
  return isoDay % 7;
}

/**
 * Check if a date is a "Fresh Roast" day (Fri, Sat, Sun)
 * Uses timezone-aware calculation for Asia/Singapore
 */
function isFreshDay(
  date: Date,
  timezone: string = ORDER_DEFAULTS.timeZone,
): boolean {
  const dateKey = formatInTimeZone(date, timezone, 'yyyy-MM-dd');
  return ORDER_DEFAULTS.freshRoastDays.includes(
    getDayOfWeekInTimezone(dateKey, timezone),
  );
}

/**
 * Availability override for a specific date (client-safe type)
 */
export interface DateOverride {
  date: string;
  type: 'whitelist' | 'blackout';
  targetTags?: string[];
}

/**
 * Result of checking date availability with overrides
 */
export interface DateAvailabilityInfo {
  /** Whether to store is open on this date */
  storeOpen: boolean;
  /** Whether fresh/frozen products are available (for fresh roast dots) */
  freshAvailable: boolean;
  /** Whether seasonal products are available (for seasonal dots) */
  seasonalAvailable: boolean;
  /** Whether date is seasonal-only (blocks regular products) */
  seasonalOnly: boolean;
  /** Human-readable message for UI */
  message: string;
  /** Optional reason for restrictions */
  reason?:
    | 'store_closed'
    | 'fresh_blackout'
    | 'weekday'
    | 'fresh_whitelist'
    | 'fresh_cutoff_passed'
    | 'seasonal_cutoff_passed';
}

/**
 * Detailed availability flags for a delivery date.
 * Centralizes logic for store closure, fresh roast, and seasonal items.
 *
 * @param dateStr - Date string in YYYY-MM-DD format
 * @param overrides - Array of availability overrides from server
 * @param seasonalEvent - Optional seasonal event to check seasonal availability
 * @param now - Current date for cutoff validation (defaults to now)
 * @returns Object containing availability flags and reason
 */
export function getDeliveryDateFlags(
  dateStr: string,
  overrides: DateOverride[] = [],
  seasonalEvent: SeasonalEvent | null = null,
  now: Date = new Date(),
): {
  storeOpen: boolean;
  freshAvailable: boolean;
  seasonalAvailable: boolean;
  seasonalOnly: boolean;
  reason?: DateAvailabilityInfo['reason'];
} {
  const date = parseDateOnlyUtc(dateStr);
  const dateOverrides = overrides.filter((o) => o.date === dateStr);

  const storeClosedOverride = dateOverrides.find(
    (o) => o.type === 'blackout' && !o.targetTags?.length,
  );
  if (storeClosedOverride) {
    return {
      storeOpen: false,
      freshAvailable: false,
      seasonalAvailable: false,
      seasonalOnly: false,
      reason: 'store_closed',
    };
  }

  const isNormalFreshDay = isFreshDay(date);
  const freshBlackoutOverride = dateOverrides.find(
    (o) => o.type === 'blackout' && o.targetTags?.length,
  );
  const freshWhitelistOverride = dateOverrides.find(
    (o) => o.type === 'whitelist' && o.targetTags?.length,
  );

  const freshCutoffPassed = !isDateAfterCutoff(
    dateStr,
    now,
    ORDER_DEFAULTS.cutoffs.fresh,
    ORDER_DEFAULTS.timeZone,
  );

  let freshAvailable = false;
  let freshReason: DateAvailabilityInfo['reason'] = undefined;

  if (freshBlackoutOverride) {
    freshReason = 'fresh_blackout';
  } else if (isNormalFreshDay || freshWhitelistOverride) {
    if (freshCutoffPassed) {
      freshReason = 'fresh_cutoff_passed';
    } else {
      freshAvailable = true;
      if (freshWhitelistOverride) freshReason = 'fresh_whitelist';
    }
  } else {
    freshReason = 'weekday';
  }

  let seasonalAvailable = false;
  let seasonalOnly = false;
  let seasonalReason: DateAvailabilityInfo['reason'] = undefined;

  if (seasonalEvent && seasonalEvent.activeDates.includes(dateStr)) {
    if (freshCutoffPassed) {
      seasonalReason = 'seasonal_cutoff_passed';
    } else {
      seasonalAvailable = true;
      seasonalOnly = isSeasonalOnlyDate(seasonalEvent, dateStr);
    }
  }

  return {
    storeOpen: true,
    freshAvailable,
    seasonalAvailable,
    seasonalOnly,
    reason: seasonalReason && !seasonalAvailable ? seasonalReason : freshReason,
  };
}

/**
 * Check date availability considering overrides.
 * Used by the delivery date selector to show appropriate messages.
 *
 * @param dateStr - Date string in YYYY-MM-DD format
 * @param overrides - Array of availability overrides from server
 * @param now - Current date for cutoff validation (defaults to now)
 * @param seasonalEvent - Optional seasonal event to check seasonal availability
 * @returns Availability info including message for UI display
 */
export function getDateAvailabilityInfo(
  dateStr: string | null,
  overrides: DateOverride[] = [],
  now: Date = new Date(),
  seasonalEvent: SeasonalEvent | null = null,
): DateAvailabilityInfo {
  if (!dateStr) {
    return {
      storeOpen: true,
      freshAvailable: false,
      seasonalAvailable: false,
      seasonalOnly: false,
      message: 'Select date to see fresh roast availability',
    };
  }

  const flags = getDeliveryDateFlags(dateStr, overrides, seasonalEvent, now);

  // Format date for display in messages (e.g., "27 Jan")
  const date = parseDateOnlyUtc(dateStr);
  const formattedDate = formatInTimeZone(
    date,
    ORDER_DEFAULTS.timeZone,
    'd MMM',
  );

  let message = '';
  if (!flags.storeOpen) {
    message = 'Store closed on this date';
  } else if (
    flags.freshAvailable &&
    flags.seasonalAvailable &&
    !flags.seasonalOnly
  ) {
    // Both fresh and seasonal available
    message = `${formattedDate}: ${seasonalEvent?.sectionTitle ?? 'Seasonal'}, Fresh & Frozen available`;
  } else if (flags.seasonalOnly) {
    // Seasonal-only date - blocks regular products
    message = `${formattedDate}: Only frozen available`;
  } else if (flags.freshAvailable) {
    message = `${formattedDate}: Both fresh & frozen available`;
  } else {
    message = `${formattedDate}: Only frozen available`;
  }

  return {
    ...flags,
    message,
    seasonalOnly: flags.seasonalOnly || false,
  };
}
