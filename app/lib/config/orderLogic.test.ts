import {describe, expect, it} from 'vitest';

import {getNextAvailableDateForTags, isProductAvailable} from './orderLogic';

describe('orderLogic.isProductAvailable', () => {
  const freshTags = ['fresh'];

  it('rejects fresh items after the 2-day cutoff', () => {
    const deliveryDate = '2025-01-11';
    const afterCutoff = new Date('2025-01-09T20:30:00Z');

    expect(isProductAvailable(freshTags, deliveryDate, [], afterCutoff)).toBe(
      false,
    );
  });

  it('allows fresh items before the cutoff', () => {
    const deliveryDate = '2025-01-11';
    const beforeCutoff = new Date('2025-01-09T19:00:00Z');

    expect(isProductAvailable(freshTags, deliveryDate, [], beforeCutoff)).toBe(
      true,
    );
  });

  it('returns false on invalid dates', () => {
    expect(isProductAvailable(freshTags, 'invalid-date')).toBe(false);
  });

  it('uses standard cutoff for non-fresh items', () => {
    const deliveryDate = '2025-01-11';
    const afterStandardCutoff = new Date('2025-01-10T21:00:00Z');
    const beforeStandardCutoff = new Date('2025-01-10T19:00:00Z');

    expect(isProductAvailable([], deliveryDate, [], afterStandardCutoff)).toBe(
      false,
    );
    expect(isProductAvailable([], deliveryDate, [], beforeStandardCutoff)).toBe(
      true,
    );
  });
});

describe('orderLogic.getNextAvailableDateForTags', () => {
  it('returns the next fresh day after the selected date', () => {
    const fromDate = new Date('2025-01-06T00:00:00Z');
    const now = new Date('2025-01-01T12:00:00Z');

    const nextDate = getNextAvailableDateForTags({
      fromDate,
      tags: ['fresh_roast'],
      now,
    });

    expect(nextDate).toBe('2025-01-11');
  });

  it('uses today as the base when the selected date is in the past', () => {
    const fromDate = new Date('2025-01-01T00:00:00Z');
    const now = new Date('2025-01-10T12:00:00Z');

    const nextDate = getNextAvailableDateForTags({
      fromDate,
      tags: [],
      now,
    });

    expect(nextDate).toBe('2025-01-11');
  });

  it('honors whitelist overrides on normally unavailable fresh days', () => {
    const fromDate = new Date('2025-01-06T00:00:00Z');
    const now = new Date('2025-01-01T12:00:00Z');

    const nextDate = getNextAvailableDateForTags({
      fromDate,
      tags: ['fresh_roast'],
      now,
      overrides: [
        {date: '2025-01-07', type: 'whitelist', targetTags: ['fresh']},
      ],
    });

    expect(nextDate).toBe('2025-01-07');
  });
});
