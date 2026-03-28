import {
  ORDER_DEFAULTS,
  getTimeSlotsForMethod as _getTimeSlotsForMethod,
  getAllTimeSlotIds,
} from '~/lib/config/orderDefaults';
import {TIME_SLOT_OVERRIDES} from '~/lib/config/fulfillmentOverrides';
export {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';
export {ORDER_COOKIE_NAME} from '~/lib/config/orderLogic';
export type {AvailabilityOverride} from '~/lib/availability';

/**
 * Get time slots for a specific fulfillment method
 * Pass optional date to get override slots for special dates
 */
export function getTimeSlotsForMethod(
  method: Parameters<typeof _getTimeSlotsForMethod>[0],
  date?: string,
) {
  return _getTimeSlotsForMethod(method, date);
}

export {getAllTimeSlotIds};

/**
 * Get time slot label by ID (searches all methods)
 */
export function getTimeSlotLabel(id: string): string {
  for (const fulfillment of Object.values(ORDER_DEFAULTS.fulfillment)) {
    const slot = fulfillment.timeSlots.find((s) => s.id === id);
    if (slot) return slot.label;
  }

  for (const override of TIME_SLOT_OVERRIDES) {
    const slot = override.slots.find((s) => s.id === id);
    if (slot) return slot.label;
  }

  return id;
}
