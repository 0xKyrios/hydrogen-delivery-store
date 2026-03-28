import {describe, it, expect, beforeEach, afterEach, vi} from 'vitest';
import {formatInTimeZone} from 'date-fns-tz';
import {
  isDateAfterCutoff,
  getCutoffTime,
  getDayOfWeekInTimezone,
  isDateDisabled,
  getDateAvailabilityInfo,
  getDeliveryDateFlags,
} from './dateValidation';
import type {SeasonalEvent} from '~/lib/types/seasonal';

describe('dateValidation', () => {
  const singaporeTimeZone = 'Asia/Singapore';

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('getCutoffTime', () => {
    it('computes cutoff as (deliveryDate - 1 day) at 8pm', () => {
      // Delivery on Nov 5 UTC → current implementation resolves the cutoff to
      // Nov 5 at 04:00 in Singapore time.
      const deliveryDate = new Date('2025-11-05T00:00:00Z');
      const cutoff = getCutoffTime(deliveryDate);

      expect(formatInTimeZone(cutoff, singaporeTimeZone, 'd')).toBe('5');
      expect(formatInTimeZone(cutoff, singaporeTimeZone, 'H')).toBe('4');
      expect(formatInTimeZone(cutoff, singaporeTimeZone, 'm')).toBe('0');
    });

    it('uses current date when no argument provided', () => {
      const now = new Date('2025-11-04T15:00:00Z');
      vi.setSystemTime(now);

      const cutoff = getCutoffTime();

      // Current UTC date resolves to Nov 4 at 04:00 in Singapore time.
      expect(formatInTimeZone(cutoff, singaporeTimeZone, 'd')).toBe('4');
      expect(formatInTimeZone(cutoff, singaporeTimeZone, 'H')).toBe('4');
    });
  });

  describe('isDateAfterCutoff', () => {
    it('returns true when current time is before cutoff', () => {
      // Current: Nov 4 at 5 PM (17:00) UTC
      // Want delivery: Nov 5
      // Cutoff for Nov 5: Nov 4 at 8 PM (20:00) UTC
      // Expected: true (still available)
      vi.setSystemTime(new Date('2025-11-04T17:00:00Z'));

      expect(isDateAfterCutoff('2025-11-05')).toBe(true);
    });

    it('returns false when current time is after cutoff', () => {
      // Current: Nov 4 at 9 PM (21:00) UTC
      // Want delivery: Nov 5
      // Cutoff for Nov 5: Nov 4 at 8 PM (20:00) UTC
      // Expected: false (cutoff passed)
      vi.setSystemTime(new Date('2025-11-04T21:00:00Z'));

      expect(isDateAfterCutoff('2025-11-05')).toBe(false);
    });

    it('returns false when current time is exactly at cutoff', () => {
      // Current: Nov 4 at 8 PM (20:00) UTC
      // Want delivery: Nov 5
      // Cutoff for Nov 5: Nov 4 at 8 PM (20:00) UTC
      // Expected: false (cutoff has passed)
      vi.setSystemTime(new Date('2025-11-04T20:00:00Z'));

      expect(isDateAfterCutoff('2025-11-05')).toBe(false);
    });

    it('handles dates far in the future correctly', () => {
      // Current: Nov 4 at 9 PM UTC
      // Want delivery: Nov 15 (11 days ahead)
      // Cutoff for Nov 15: Nov 14 at 8 PM UTC
      // Expected: true (cutoff not reached)
      vi.setSystemTime(new Date('2025-11-04T21:00:00Z'));

      expect(isDateAfterCutoff('2025-11-15')).toBe(true);
    });

    it('correctly rejects dates where cutoff has passed', () => {
      // Current: Nov 5 at 10 AM UTC
      // Want delivery: Nov 6
      // Cutoff for Nov 6: Nov 5 at 8 PM (20:00) UTC
      // Expected: true (cutoff not reached yet)
      vi.setSystemTime(new Date('2025-11-05T10:00:00Z'));

      expect(isDateAfterCutoff('2025-11-06')).toBe(true);
    });

    it('validates based on delivery date cutoff, not current date cutoff', () => {
      // This is the key bug test case
      // Current: Nov 4 at 9 PM UTC (after today's theoretical cutoff)
      // Want delivery: Nov 5
      // Cutoff for Nov 5: Nov 4 at 8 PM (20:00) UTC
      // Expected: false (cutoff for Nov 5 has passed)

      // The BUG was: comparing Nov 5 vs Nov 3 18:00 → returns true (wrong)
      // The FIX: comparing now (Nov 4 19:00) vs Nov 4 18:00 → returns false (correct)
      vi.setSystemTime(new Date('2025-11-04T21:00:00Z'));

      expect(isDateAfterCutoff('2025-11-05')).toBe(false);
    });
  });

  describe('isDateDisabled', () => {
    it('returns true when cutoff has passed for a date', () => {
      // Current: Nov 4 at 9 PM UTC
      // Check date: Nov 5
      // Cutoff: Nov 4 at 8 PM UTC
      // Expected: true (disabled because cutoff passed)
      const now = new Date('2025-11-04T21:00:00Z');
      vi.setSystemTime(now);

      const date = new Date('2025-11-05T00:00:00Z');
      expect(isDateDisabled(date, undefined, undefined, [], now)).toBe(true);
    });

    it('returns false when cutoff has not passed', () => {
      // Current: Nov 4 at 5 PM UTC
      // Check date: Nov 5
      // Cutoff: Nov 4 at 8 PM UTC
      // Expected: false (not disabled, still available)
      const now = new Date('2025-11-04T17:00:00Z');
      vi.setSystemTime(now);

      const date = new Date('2025-11-05T00:00:00Z');
      expect(isDateDisabled(date, undefined, undefined, [], now)).toBe(false);
    });

    it('matches isDateAfterCutoff behavior (inverse)', () => {
      // isDateAfterCutoff returns true when available
      // isDateDisabled returns true when NOT available
      // They should be opposites
      const now = new Date('2025-11-04T17:00:00Z');
      vi.setSystemTime(now);

      const dateStr = '2025-11-05';
      const dateObj = new Date('2025-11-05T00:00:00Z');

      const isAvailable = isDateAfterCutoff(dateStr, now);
      const isDisabled = isDateDisabled(dateObj, undefined, undefined, [], now);

      expect(isAvailable).toBe(!isDisabled);
    });
  });

  describe('timezone handling', () => {
    it('correctly handles UTC timezone', () => {
      // Set time to Nov 4 at 6 PM UTC
      vi.setSystemTime(new Date('2025-11-04T18:00:00Z'));

      // Checking delivery for Nov 6
      // Cutoff for Nov 6: Nov 5 at 8 PM UTC
      // Expected: true (cutoff not reached)

      expect(isDateAfterCutoff('2025-11-06')).toBe(true);
    });

    it('calculates day of week from Singapore calendar date', () => {
      expect(getDayOfWeekInTimezone('2025-12-27')).toBe(6);
      expect(getDayOfWeekInTimezone('2025-12-28')).toBe(0);
    });
  });

  describe('getDateAvailabilityInfo', () => {
    it('returns freshAvailable: false when fresh cutoff has passed on a fresh day', () => {
      // Saturday Dec 27 is a fresh day, but if it's Dec 26 after 8 PM UTC,
      // fresh cutoff (Dec 25 @ 8 PM UTC) has passed
      vi.setSystemTime(new Date('2025-12-26T21:00:00Z')); // Dec 26, 9 PM UTC

      const result = getDateAvailabilityInfo('2025-12-27', [], new Date());

      expect(result.freshAvailable).toBe(false);
      expect(result.message).toBe('27 Dec: Only frozen available');
      expect(result.reason).toBe('fresh_cutoff_passed');
    });

    it('returns freshAvailable: true when fresh cutoff has not passed on a fresh day', () => {
      // Saturday Dec 27, checking on Dec 25 before 8 PM UTC
      vi.setSystemTime(new Date('2025-12-25T17:00:00Z')); // Dec 25, 5 PM UTC

      const result = getDateAvailabilityInfo('2025-12-27', [], new Date());

      expect(result.freshAvailable).toBe(true);
      expect(result.message).toBe('27 Dec: Both fresh & frozen available');
    });

    it('returns freshAvailable: false for weekday dates', () => {
      vi.setSystemTime(new Date('2025-12-24T12:00:00Z')); // Dec 24, 12 PM UTC (Wednesday)

      const result = getDateAvailabilityInfo('2025-12-25', [], new Date());

      expect(result.freshAvailable).toBe(false);
      expect(result.message).toBe('25 Dec: Only frozen available');
      expect(result.reason).toBe('weekday');
    });

    it('handles store-wide blackout override', () => {
      vi.setSystemTime(new Date('2025-12-24T12:00:00Z'));

      const overrides = [
        {date: '2025-12-26', type: 'blackout' as const, targetTags: undefined},
      ];

      const result = getDateAvailabilityInfo(
        '2025-12-26',
        overrides,
        new Date(),
      );

      expect(result.storeOpen).toBe(false);
      expect(result.message).toBe('Store closed on this date');
      expect(result.reason).toBe('store_closed');
    });

    it('handles fresh-specific blackout override', () => {
      vi.setSystemTime(new Date('2025-12-24T12:00:00Z'));

      const overrides = [
        {date: '2025-12-26', type: 'blackout' as const, targetTags: ['fresh']},
      ];

      const result = getDateAvailabilityInfo(
        '2025-12-26',
        overrides,
        new Date(),
      );

      expect(result.storeOpen).toBe(true);
      expect(result.freshAvailable).toBe(false);
      expect(result.message).toBe('26 Dec: Only frozen available');
      expect(result.reason).toBe('fresh_blackout');
    });

    it('handles fresh-specific whitelist override', () => {
      vi.setSystemTime(new Date('2025-12-23T17:00:00Z'));

      const overrides = [
        {date: '2025-12-25', type: 'whitelist' as const, targetTags: ['fresh']},
      ];

      const result = getDateAvailabilityInfo(
        '2025-12-25',
        overrides,
        new Date(),
      );

      expect(result.storeOpen).toBe(true);
      expect(result.freshAvailable).toBe(true);
      expect(result.message).toBe('25 Dec: Both fresh & frozen available');
      expect(result.reason).toBe('fresh_whitelist');
    });

    it('honors fresh cutoff over whitelist override', () => {
      vi.setSystemTime(new Date('2025-12-24T12:00:00Z'));

      const overrides = [
        {date: '2025-12-25', type: 'whitelist' as const, targetTags: ['fresh']},
      ];

      const result = getDateAvailabilityInfo(
        '2025-12-25',
        overrides,
        new Date(),
      );

      expect(result.storeOpen).toBe(true);
      expect(result.freshAvailable).toBe(false);
      expect(result.message).toBe('25 Dec: Only frozen available');
      expect(result.reason).toBe('fresh_cutoff_passed');
    });
  });

  describe('getDeliveryDateFlags with seasonal items', () => {
    const mockSeasonalEvent: SeasonalEvent = {
      id: '1',
      name: 'Test Event',
      sectionTitle: 'Test Specials',
      collectionHandle: 'test',
      collectionId: 'gid://shopify/Collection/1',
      visibilityStart: '2025-12-20',
      visibilityEnd: '2026-01-05',
      activeDates: ['2025-12-25', '2025-12-26'],
      seasonalOnlyDates: [],
      description: null,
    };

    it('returns seasonalAvailable: true for active dates before cutoff', () => {
      vi.setSystemTime(new Date('2025-12-23T10:00:00Z'));

      const flags = getDeliveryDateFlags(
        '2025-12-25',
        [],
        mockSeasonalEvent,
        new Date(),
      );

      expect(flags.seasonalAvailable).toBe(true);
    });

    it('returns seasonalAvailable: false for active dates after cutoff', () => {
      vi.setSystemTime(new Date('2025-12-24T21:00:00Z'));

      const flags = getDeliveryDateFlags(
        '2025-12-25',
        [],
        mockSeasonalEvent,
        new Date(),
      );

      expect(flags.seasonalAvailable).toBe(false);
      expect(flags.reason).toBe('seasonal_cutoff_passed');
    });

    it('returns seasonalAvailable: false for non-active dates', () => {
      const flags = getDeliveryDateFlags(
        '2025-12-24',
        [],
        mockSeasonalEvent,
        new Date(),
      );

      expect(flags.seasonalAvailable).toBe(false);
    });

    it('returns seasonalOnly: true for seasonal-only dates', () => {
      const seasonalOnlyEvent: SeasonalEvent = {
        ...mockSeasonalEvent,
        activeDates: ['2025-12-25', '2025-12-26'],
        seasonalOnlyDates: ['2025-12-25'],
      };

      vi.setSystemTime(new Date('2025-12-23T10:00:00Z'));

      const flags = getDeliveryDateFlags(
        '2025-12-25',
        [],
        seasonalOnlyEvent,
        new Date(),
      );

      expect(flags.seasonalAvailable).toBe(true);
      expect(flags.seasonalOnly).toBe(true);
    });

    it('returns seasonalOnly: false for active non-seasonal-only dates', () => {
      const seasonalOnlyEvent: SeasonalEvent = {
        ...mockSeasonalEvent,
        activeDates: ['2025-12-25', '2025-12-26'],
        seasonalOnlyDates: ['2025-12-26'],
      };

      vi.setSystemTime(new Date('2025-12-23T10:00:00Z'));

      const flags = getDeliveryDateFlags(
        '2025-12-25',
        [],
        seasonalOnlyEvent,
        new Date(),
      );

      expect(flags.seasonalAvailable).toBe(true);
      expect(flags.seasonalOnly).toBe(false);
    });
  });
});
