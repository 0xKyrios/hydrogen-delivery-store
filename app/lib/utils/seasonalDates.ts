import type {SeasonalEvent, SeasonalAvailability} from '~/lib/types/seasonal';
import {
  hasTagSubstring,
  isAddonTag,
  normalizeTagValue,
  normalizeTags,
} from '~/lib/utils/tagUtils';

/**
 * Check if a date is within the event's visibility window (inclusive).
 * The visibility window is when seasonal products should be shown on the UI
 * (though they may be greyed out if not an active date).
 */
export function isInVisibilityWindow(
  event: SeasonalEvent,
  dateStr: string,
): boolean {
  return dateStr >= event.visibilityStart && dateStr <= event.visibilityEnd;
}

/**
 * Check if a date is an active seasonal date (when products can be purchased).
 */
export function isActiveSeasonalDate(
  event: SeasonalEvent,
  dateStr: string,
): boolean {
  return event.activeDates.includes(dateStr);
}

/**
 * Check if a date is a seasonal-only date (when regular products are blocked).
 * Returns false if seasonalOnlyDates is empty/undefined.
 */
export function isSeasonalOnlyDate(
  event: SeasonalEvent,
  dateStr: string,
): boolean {
  return event.seasonalOnlyDates.includes(dateStr);
}

/**
 * Get the next active seasonal date from a given date (exclusive).
 * Returns null if no future active dates exist.
 */
export function getNextSeasonalActiveDate(
  event: SeasonalEvent,
  fromDateStr: string,
): string | null {
  // Sort active dates to ensure correct order
  const sortedDates = [...event.activeDates].sort();

  // Find first date after fromDateStr
  const nextDate = sortedDates.find((date) => date > fromDateStr);
  return nextDate ?? null;
}

/**
 * Get the seasonal availability status for a given date.
 * Used to determine how to display products and what actions are available.
 *
 * @param event - The current seasonal event (null if no event is active)
 * @param dateStr - The date to check (YYYY-MM-DD format)
 * @returns SeasonalAvailability indicating the status
 */
export function getSeasonalAvailability(
  event: SeasonalEvent | null,
  dateStr: string,
): SeasonalAvailability {
  // No active event - seasonal products should be hidden
  if (!event) {
    return {status: 'hidden'};
  }

  // Date is outside visibility window - seasonal products hidden
  if (!isInVisibilityWindow(event, dateStr)) {
    return {status: 'hidden'};
  }

  // Date is an active seasonal date - seasonal products purchasable
  if (isActiveSeasonalDate(event, dateStr)) {
    return {status: 'active', event};
  }

  // Within visibility window but not active - show greyed out
  const nextActiveDate = getNextSeasonalActiveDate(event, dateStr);
  return {
    status: 'visible',
    event,
    nextActiveDate,
  };
}

/**
 * Check if a product should be treated as "seasonal" based on its tags.
 * Seasonal products have special availability rules.
 */
export function isSeasonalProduct(
  tags: Array<string | null | undefined>,
): boolean {
  return hasTagSubstring(tags, 'seasonal');
}

/**
 * Check if a product is always available (sauces, add-ons).
 * These products are NOT blocked on seasonal-only dates.
 */
export function isAlwaysAvailableProduct(
  tags: Array<string | null | undefined>,
  productType?: string | null,
): boolean {
  const normalizedType = normalizeTagValue(productType);
  const normalizedTags = normalizeTags(tags);

  const isSauce =
    normalizedTags.some((tag) => tag.includes('sauce')) ||
    normalizedType.includes('sauce');
  const isAddon =
    normalizedTags.some((tag) => isAddonTag(tag)) || isAddonTag(normalizedType);

  return isSauce || isAddon;
}

/**
 * Determine if a product should be available on a given date,
 * considering seasonal restrictions.
 *
 * Logic:
 * 1. Sauces and add-ons are ALWAYS available (unless store closed)
 * 2. On seasonal-only dates: only seasonal products available
 * 3. On active dates (not seasonal-only): both seasonal and regular products available
 * 4. On non-active dates: seasonal products NOT available, others are
 */
export function getSeasonalProductStatus(
  tags: Array<string | null | undefined>,
  dateStr: string,
  event: SeasonalEvent | null,
  productType?: string | null,
): {
  allowed: boolean;
  reason?: 'seasonal_only' | 'not_seasonal_date';
} {
  const isAlwaysAvailable = isAlwaysAvailableProduct(tags, productType);
  const isSeasonal = isSeasonalProduct(tags);
  const availability = getSeasonalAvailability(event, dateStr);

  // Always-available products (sauces, add-ons) bypass seasonal logic
  if (isAlwaysAvailable) {
    return {allowed: true};
  }

  // No event or outside visibility window - seasonal products NOT available
  if (!event || availability.status === 'hidden') {
    if (isSeasonal) {
      return {allowed: false, reason: 'not_seasonal_date'};
    }
    return {allowed: true};
  }

  // Check if it's a seasonal-only date (blocks regular products)
  if (isSeasonalOnlyDate(event, dateStr)) {
    if (isSeasonal) {
      return {allowed: true};
    }
    return {allowed: false, reason: 'seasonal_only'};
  }

  // Check if it's an active date (seasonal products allowed alongside regular)
  if (isActiveSeasonalDate(event, dateStr)) {
    // Both seasonal and regular products allowed
    return {allowed: true};
  }

  // Within visibility window but not an active date - seasonal products NOT available
  if (isSeasonal) {
    return {allowed: false, reason: 'not_seasonal_date'};
  }

  // Normal date, normal product - allowed
  return {allowed: true};
}
