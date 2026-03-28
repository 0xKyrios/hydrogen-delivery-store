import {describe, it, expect} from 'vitest';
import {getTimeSlotsForMethod} from './orderDefaults';
import {TIME_SLOT_OVERRIDES} from './fulfillmentOverrides';

describe('Fulfillment Overrides', () => {
  it('returns default slots when no override exists for date', () => {
    const slots = getTimeSlotsForMethod('pickup', '2024-12-25');
    // Default pickup has 7 slots
    expect(slots).toHaveLength(7);
    expect(slots[0].id).toBe('11_12');
  });

  it('returns default delivery slots when no override exists', () => {
    const slots = getTimeSlotsForMethod('delivery', '2024-12-25');
    // Default delivery has 1 slot
    expect(slots).toHaveLength(1);
    expect(slots[0].id).toBe('10_15');
  });

  it('uses empty TIME_SLOT_OVERRIDES by default', () => {
    expect(TIME_SLOT_OVERRIDES).toHaveLength(0);
  });
});
