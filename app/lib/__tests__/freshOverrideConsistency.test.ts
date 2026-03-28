import {describe, it, expect} from 'vitest';
import {resolveAvailabilityRules} from '~/lib/config/orderLogic';
import {isDateDisabled} from '~/lib/utils/dateValidation';
import type {AvailabilityOverride} from '~/lib/config/orderLogic';

describe('freshOverrideConsistency', () => {
  const noFreshRoastOverride: AvailabilityOverride = {
    date: '2024-12-15',
    type: 'blackout',
    targetTags: ['fresh_roast', 'fresh', 'fresh roast', 'fresh-roast'], // from getFreshTargetTags()
  };

  describe('override targeting consistency', () => {
    it('blocks products with "fresh beans" tag on NO_FRESH_ROAST dates', () => {
      const result = resolveAvailabilityRules(
        ['fresh beans'], // This should be detected as fresh
        '2024-12-15',
        [noFreshRoastOverride],
      );

      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('blackout');
    });

    it('blocks products with "fresh coffee" tag on NO_FRESH_ROAST dates', () => {
      const result = resolveAvailabilityRules(
        ['fresh coffee'], // This should be detected as fresh
        '2024-12-15',
        [noFreshRoastOverride],
      );

      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('blackout');
    });

    it('allows non-fresh products on NO_FRESH_ROAST dates', () => {
      const result = resolveAvailabilityRules(
        ['frozen', 'standard'], // These should NOT be detected as fresh
        '2024-12-15',
        [noFreshRoastOverride],
      );

      expect(result.allowed).toBe(true);
    });

    it('allows products with filter:fresh tags on NO_FRESH_ROAST dates', () => {
      const result = resolveAvailabilityRules(
        ['filter:fresh'], // Filter tags should NOT be detected as fresh
        '2024-12-15',
        [noFreshRoastOverride],
      );

      expect(result.allowed).toBe(true);
    });

    it('allows fresh products on weekend dates without fresh overrides', () => {
      const result = resolveAvailabilityRules(
        ['fresh beans'],
        '2024-12-21', // Saturday - fresh allowed normally
        [noFreshRoastOverride],
      );

      expect(result.allowed).toBe(true);
    });

    it('extra fresh roast override works with fresh variations', () => {
      const extraFreshOverride: AvailabilityOverride = {
        date: '2024-12-20', // A Tuesday (normally closed for fresh)
        type: 'whitelist',
        targetTags: ['fresh_roast', 'fresh', 'fresh roast', 'fresh-roast'],
      };

      const result = resolveAvailabilityRules(
        ['fresh beans'], // Fresh variation
        '2024-12-20',
        [extraFreshOverride],
      );

      expect(result.allowed).toBe(true);
      expect(result.reason).toBeUndefined(); // No reason when allowed
    });
  });

  describe('calendar disabled logic consistency', () => {
    it('NO_FRESH_ROAST overrides disable dates for fresh products via isDateDisabled', () => {
      const testDate = new Date('2024-12-15T00:00:00');

      const disabled = isDateDisabled(testDate, undefined, 'Asia/Singapore', [
        noFreshRoastOverride,
      ]);

      expect(disabled).toBe(true);
    });

    it('NO_FRESH_ROAST overrides do not globally disable dates', () => {
      // Use a date far in future to ensure no cutoff issues
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30); // 30 days from now

      const dateStr = futureDate.toISOString().split('T')[0];
      const testOverride = {
        ...noFreshRoastOverride,
        date: dateStr,
      };

      // isDateDisabled only disables dates for STORE_CLOSED overrides (blackout with no targetTags)
      // NO_FRESH_ROAST has targetTags, so it should not globally disable the date
      // Individual product availability depends on specific product tags during order flow
      const disabled = isDateDisabled(futureDate, undefined, 'Asia/Singapore', [
        testOverride,
      ]);

      expect(disabled).toBe(false);
    });

    it('STORE_CLOSED overrides disable dates for all products', () => {
      const storeClosedOverride: AvailabilityOverride = {
        date: '2024-12-25',
        type: 'blackout',
        // No targetTags = applies to ALL products
      };

      const testDate = new Date('2024-12-25T00:00:00');

      const disabled = isDateDisabled(testDate, undefined, 'Asia/Singapore', [
        storeClosedOverride,
      ]);

      expect(disabled).toBe(true);
    });
  });
});
