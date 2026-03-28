import type {OrderLogicConfig, FulfillmentMethod} from '~/lib/types/order';
import {
  getTimeSlotOverride,
  TIME_SLOT_OVERRIDES,
} from '~/lib/config/fulfillmentOverrides';
import {SITE} from '~/lib/config/site';

export const ORDER_DEFAULTS: OrderLogicConfig = {
  timeZone: SITE.regional.timezone,
  fulfillment: {
    delivery: {
      label: 'Delivery',
      timeSlots: [
        {id: '10_15', label: '10 AM - 3 PM', start: '10:00', end: '15:00'},
      ],
    },
    pickup: {
      label: 'Pickup',
      timeSlots: [
        {id: '11_12', label: '11 AM', start: '11:00', end: '12:00'},
        {id: '12_13', label: '12 PM', start: '12:00', end: '13:00'},
        {id: '13_14', label: '1 PM', start: '13:00', end: '14:00'},
        {id: '14_15', label: '2 PM', start: '14:00', end: '15:00'},
        {id: '15_16', label: '3 PM', start: '15:00', end: '16:00'},
        {id: '16_17', label: '4 PM', start: '16:00', end: '17:00'},
        {id: '17_18', label: '5 PM', start: '17:00', end: '18:00'},
      ],
    },
  },
  cutoffs: {
    standard: {
      daysBefore: 1,
      hour: 20,
      minute: 0,
    },
    fresh: {
      daysBefore: 2,
      hour: 20,
      minute: 0,
    },
  },
  freshRoastDays: [6, 0],
  maxOrderAheadMonths: 3,
} as const;

/**
 * Get time slots for a specific fulfillment method
 * Returns override slots if available for the date, otherwise returns default slots
 */
export function getTimeSlotsForMethod(
  method: FulfillmentMethod,
  date?: string,
) {
  if (date) {
    const override = getTimeSlotOverride(date, method);
    if (override) {
      return override;
    }
  }
  return ORDER_DEFAULTS.fulfillment[method].timeSlots;
}

/**
 * Get all unique time slot IDs across all methods
 */
export function getAllTimeSlotIds() {
  const defaultIds = Object.values(ORDER_DEFAULTS.fulfillment).flatMap((f) =>
    f.timeSlots.map((s) => s.id),
  );

  const overrideIds = TIME_SLOT_OVERRIDES.flatMap((override) =>
    override.slots.map((slot) => slot.id),
  );

  return Array.from(new Set([...defaultIds, ...overrideIds]));
}
