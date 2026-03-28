import {formatInTimeZone} from 'date-fns-tz';
import {enUS} from 'date-fns/locale/en-US';
import {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';

const HYDRATION_SAFE_TIMEZONE = 'UTC';

export function parseDateOnlyUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00Z`);
}

/**
 * Extracts the local calendar date from a Date object as YYYY-MM-DD string.
 * Use this when you need the calendar date the user intended to select,
 * NOT when you need to convert a moment in time to a specific timezone.
 *
 * This is essential for react-day-picker dates, which represent midnight
 * in the user's local timezone.
 *
 * Uses configured timezone to ensure consistent results across all environments.
 */
export function toLocalDateString(date: Date): string {
  return formatInTimeZone(date, ORDER_DEFAULTS.timeZone, 'yyyy-MM-dd');
}

export function formatDisplayDate(date: Date): string {
  return formatInTimeZone(date, HYDRATION_SAFE_TIMEZONE, 'd MMM', {
    locale: enUS,
  });
}

export function formatDisplayDateWithYear(date: Date): string {
  return formatInTimeZone(date, HYDRATION_SAFE_TIMEZONE, 'd MMM yyyy', {
    locale: enUS,
  });
}

export function formatDisplayDateWithWeekday(date: Date): string {
  return formatInTimeZone(date, HYDRATION_SAFE_TIMEZONE, 'EEE, d MMM', {
    locale: enUS,
  });
}
