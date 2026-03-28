import {describe, it, expect, beforeEach} from 'vitest';
import {validateSelection} from './orderSelectionValidation';
import type {OrderSelection} from '~/lib/types/order';

describe('validateSelection', () => {
  let testDate: Date;

  beforeEach(() => {
    // Set test date to Friday 10 AM SGT
    // This allows ordering for dates >= 2025-01-11 (Saturday)
    // since cutoff for Jan 11 is Jan 10 at 6 PM (still in future)
    testDate = new Date('2025-01-10T10:00:00+08:00'); // Friday 10 AM SGT
  });

  const runValidation = (
    selection: OrderSelection,
    mode: 'partial' | 'complete' = 'complete',
    now: Date = testDate,
  ) =>
    validateSelection(selection, {
      now,
      mode,
    });

  describe('complete mode', () => {
    it('rejects null method', () => {
      const selection: OrderSelection = {
        method: null,
        date: null,
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.method).toBe('Delivery method is required');
    });

    it('rejects null date when method present', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: null,
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.date).toBe('Date is required');
    });

    it('rejects delivery without slot', () => {
      const selection: OrderSelection = {
        method: 'delivery',
        date: '2025-01-11', // Friday
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.slot).toBe('Time slot is required');
    });

    it('rejects pickup without slot', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-11', // Friday
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.slot).toBe('Time slot is required');
    });

    it('accepts complete delivery selection', () => {
      const selection: OrderSelection = {
        method: 'delivery',
        date: '2025-01-11', // Saturday (cutoff is Jan 10 6pm, still future)
        slot: '10_15', // Delivery only has 10_15 slot
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('accepts complete pickup selection', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-11', // Saturday (cutoff is Jan 10 6pm, still future)
        slot: '14_15',
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('partial mode', () => {
    it('accepts method only', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: null,
        slot: null,
      };

      const result = runValidation(selection, 'partial', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('accepts method + date', () => {
      const selection: OrderSelection = {
        method: 'delivery',
        date: '2025-01-11', // Saturday
        slot: null,
      };

      const result = runValidation(selection, 'partial', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('validates date when provided', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-14', // Tuesday - now valid (no weekend restriction)
        slot: null,
      };

      const result = runValidation(selection, 'partial', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('handles empty selection', () => {
      const selection: OrderSelection = {
        method: null,
        date: null,
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.method).toBe('Delivery method is required');
      expect(result.fieldErrors.date).toBe('Date is required');
    });

    it('accepts any day of week (weekend restriction removed)', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-14', // Tuesday - now valid
        slot: '14_15',
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('allows future dates regardless of cutoff time', () => {
      // Test after cutoff (Friday 7 PM SGT)
      const afterCutoffDate = new Date('2025-01-10T19:00:00+08:00');
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-12', // Sunday - still valid after cutoff
        slot: '14_15',
      };

      const result = runValidation(selection, 'complete', afterCutoffDate);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('preserves existing validation - past dates', () => {
      const pastDate = new Date('2025-01-15T10:00:00+08:00'); // Wednesday
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-11', // Friday (in the past)
        slot: null,
      };

      const result = runValidation(selection, 'complete', pastDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.date).toBe('Date cannot be in the past');
    });

    it('preserves existing validation - invalid date format', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: 'invalid-date',
        slot: null,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.date).toBe('Invalid date format');
    });

    it('validates slot when provided for pickup', () => {
      const selection: OrderSelection = {
        method: 'pickup',
        date: '2025-01-11', // Friday
        slot: 'invalid_slot' as any,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.slot).toBe('Invalid time slot');
    });

    it('validates slot when provided for delivery', () => {
      const selection: OrderSelection = {
        method: 'delivery',
        date: '2025-01-11', // Friday
        slot: 'invalid_slot' as any,
      };

      const result = runValidation(selection, 'complete', testDate);

      expect(result.isValid).toBe(false);
      expect(result.fieldErrors.slot).toBe('Invalid time slot');
    });
  });

  describe('validation matrix compliance', () => {
    it('follows validation matrix for complete mode', () => {
      const testCases = [
        // [method, date, slot, expectedValid, description]
        [null, null, null, false, 'null method should fail'],
        ['pickup', null, null, false, 'pickup without date should fail'],
        [
          'pickup',
          '2025-01-11',
          null,
          false,
          'pickup without slot should fail',
        ],
        ['pickup', '2025-01-11', '14_15', true, 'pickup with slot should pass'],
        ['delivery', null, null, false, 'delivery without date should fail'],
        [
          'delivery',
          '2025-01-11',
          null,
          false,
          'delivery without slot should fail',
        ],
        [
          'delivery',
          '2025-01-11',
          '10_15', // Delivery only has 10_15 slot
          true,
          'delivery with slot should pass',
        ],
      ];

      testCases.forEach(([method, date, slot, expectedValid, _description]) => {
        const selection: OrderSelection = {
          method: method as any,
          date: date as any,
          slot: slot as any,
        };

        const result = runValidation(selection, 'complete', testDate);

        expect(result.isValid).toBe(expectedValid);
      });
    });

    it('follows validation matrix for partial mode', () => {
      const testCases = [
        // [method, date, slot, expectedValid, description]
        [null, null, null, true, 'null method should pass in partial'],
        [
          'pickup',
          null,
          null,
          true,
          'pickup without date should pass in partial',
        ],
        [
          'pickup',
          '2025-01-11',
          null,
          true,
          'pickup with date should pass in partial',
        ],
        [
          'pickup',
          '2025-01-11',
          '14_15',
          true,
          'pickup with slot should pass in partial',
        ],
        [
          'delivery',
          null,
          null,
          true,
          'delivery without date should pass in partial',
        ],
        [
          'delivery',
          '2025-01-11',
          null,
          true,
          'delivery without slot should pass in partial',
        ],
        [
          'delivery',
          '2025-01-11',
          '10_15', // Delivery only has 10_15 slot
          true,
          'delivery with slot should pass in partial',
        ],
      ];

      testCases.forEach(([method, date, slot, expectedValid, _description]) => {
        const selection: OrderSelection = {
          method: method as any,
          date: date as any,
          slot: slot as any,
        };

        const result = runValidation(selection, 'partial', testDate);

        expect(result.isValid).toBe(expectedValid);
      });
    });
  });
});
