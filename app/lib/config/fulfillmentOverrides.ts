/**
 * Fulfillment overrides for special events and holidays
 *
 * Configure seasonal time slot modifications here.
 * Example: Holiday hours, special delivery windows, modified schedules
 */

import type {FulfillmentMethod, TimeSlotConfig} from '~/lib/types/order';

export interface TimeSlotOverride {
  date: string; // YYYY-MM-DD format
  method: FulfillmentMethod;
  slots: TimeSlotConfig[];
}

/**
 * Time slot overrides for special dates
 * Add your holiday hours, special events, or modified schedules here
 *
 * Example structure:
 * - Specific dates with custom pickup/delivery slots
 * - Holiday delivery windows
 * - Special event hours
 */
export const TIME_SLOT_OVERRIDES: TimeSlotOverride[] = [
  // Example: Add your special date overrides here
];

/**
 * Get time slot override for a specific date and method
 */
export function getTimeSlotOverride(
  date: string,
  method: FulfillmentMethod,
): TimeSlotConfig[] | undefined {
  const override = TIME_SLOT_OVERRIDES.find(
    (o) => o.date === date && o.method === method,
  );
  return override?.slots;
}

/**
 * Get all override dates for availability checks
 */
export function getOverrideDates(): Set<string> {
  return new Set(TIME_SLOT_OVERRIDES.map((o) => o.date));
}
