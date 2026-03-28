export const ORDER_WARNING_PREFIXES = {
  invalidDateCleared: 'Invalid date cleared',
  invalidTimeSlotCleared: 'Invalid time slot cleared',
  savedDateUnavailable: 'Saved date unavailable',
  deliveryDateFull: 'Delivery date fully booked',
} as const;

export const ORDER_SELECTION_WARNING_PREFIXES = [
  ORDER_WARNING_PREFIXES.invalidDateCleared,
  ORDER_WARNING_PREFIXES.invalidTimeSlotCleared,
  ORDER_WARNING_PREFIXES.savedDateUnavailable,
  ORDER_WARNING_PREFIXES.deliveryDateFull,
] as const;
