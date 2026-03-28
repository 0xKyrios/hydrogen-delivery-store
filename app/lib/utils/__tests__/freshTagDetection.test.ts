import {describe, it, expect} from 'vitest';
import {
  isFreshProduct,
  isFreshProductTag,
  normalizeTags,
} from '../freshTagDetection';

describe('freshTagDetection', () => {
  describe('isFreshProduct', () => {
    it('returns true for standard fresh tags', () => {
      expect(isFreshProduct(['fresh'])).toBe(true);
      expect(isFreshProduct(['fresh_roast'])).toBe(true);
      expect(isFreshProduct(['fresh roast'])).toBe(true);
      expect(isFreshProduct(['fresh-roast'])).toBe(true);
    });

    it('returns true for tags containing "fresh" as word', () => {
      expect(isFreshProduct(['fresh beans'])).toBe(true);
      expect(isFreshProduct(['fresh coffee'])).toBe(true);
      expect(isFreshProduct(['fresh-frozen'])).toBe(true);
      expect(isFreshProduct(['some fresh product'])).toBe(true);
    });

    it('returns false for tags with "fresh" as substring only', () => {
      expect(isFreshProduct(['freshly brewed'])).toBe(false);
      expect(isFreshProduct(['unfresh'])).toBe(false);
      expect(isFreshProduct(['refreshment'])).toBe(false);
    });

    it('returns false for filter tags containing "fresh"', () => {
      expect(isFreshProduct(['filter:fresh'])).toBe(false);
      expect(isFreshProduct(['filter:fresh_roast'])).toBe(false);
      expect(isFreshProduct(['filter:fresh beans'])).toBe(false);
    });

    it('returns false for non-fresh tags', () => {
      expect(isFreshProduct(['frozen'])).toBe(false);
      expect(isFreshProduct(['standard'])).toBe(false);
      expect(isFreshProduct([''])).toBe(false);
    });

    it('handles mixed tags correctly', () => {
      expect(isFreshProduct(['frozen', 'fresh beans'])).toBe(true);
      expect(isFreshProduct(['standard', 'premium'])).toBe(false);
      expect(isFreshProduct(['freshly roasted', 'fresh'])).toBe(true); // matches "fresh"
    });

    it('handles null/undefined tags', () => {
      expect(isFreshProduct([null, undefined])).toBe(false);
      expect(isFreshProduct(['fresh', null])).toBe(true);
      expect(isFreshProduct([undefined, 'fresh beans'])).toBe(true);
    });
  });

  describe('isFreshProductTag', () => {
    it('matches same logic as isFreshProduct for single tags', () => {
      const testTags = [
        'fresh',
        'fresh_roast',
        'fresh beans',
        'fresh coffee',
        'freshly brewed',
        'frozen',
        'standard',
      ];

      testTags.forEach((tag) => {
        expect(isFreshProductTag(tag)).toBe(isFreshProduct([tag]));
      });
    });

    it('rejects filter tags containing "fresh"', () => {
      expect(isFreshProductTag('filter:fresh')).toBe(false);
      expect(isFreshProductTag('filter:fresh_roast')).toBe(false);
    });
  });

  describe('normalizeTags', () => {
    it('converts tags to lowercase and filters nulls', () => {
      expect(
        normalizeTags(['Fresh', 'ROAST', null, undefined, 'Standard']),
      ).toEqual(['fresh', 'roast', 'standard']);
    });

    it('handles empty arrays', () => {
      expect(normalizeTags([])).toEqual([]);
      expect(normalizeTags([null, undefined])).toEqual([]);
    });
  });
});
