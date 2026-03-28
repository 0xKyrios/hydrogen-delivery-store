import {describe, it, expect} from 'vitest';
import {
  isInVisibilityWindow,
  isActiveSeasonalDate,
  isSeasonalOnlyDate,
  getNextSeasonalActiveDate,
  getSeasonalAvailability,
  isSeasonalProduct,
  isAlwaysAvailableProduct,
  getSeasonalProductStatus,
} from '../seasonalDates';
import type {SeasonalEvent} from '~/lib/types/seasonal';

const mockSeasonalEvent: SeasonalEvent = {
  id: 'gid://shopify/Metaobject/123',
  name: 'CNY 2026',
  sectionTitle: 'Lunar New Year Specials',
  collectionHandle: 'cny-2026-specials',
  collectionId: 'gid://shopify/Collection/456',
  visibilityStart: '2026-01-15',
  visibilityEnd: '2026-02-05',
  activeDates: ['2026-01-25', '2026-01-26', '2026-02-01'],
  seasonalOnlyDates: ['2026-01-26'],
  description: 'Special items for CNY',
};

describe('isInVisibilityWindow', () => {
  it('returns true when date is within visibility window', () => {
    expect(isInVisibilityWindow(mockSeasonalEvent, '2026-01-20')).toBe(true);
    expect(isInVisibilityWindow(mockSeasonalEvent, '2026-01-15')).toBe(true); // start
    expect(isInVisibilityWindow(mockSeasonalEvent, '2026-02-05')).toBe(true); // end
  });

  it('returns false when date is outside visibility window', () => {
    expect(isInVisibilityWindow(mockSeasonalEvent, '2026-01-14')).toBe(false); // before
    expect(isInVisibilityWindow(mockSeasonalEvent, '2026-02-06')).toBe(false); // after
    expect(isInVisibilityWindow(mockSeasonalEvent, '2025-12-25')).toBe(false); // way before
  });
});

describe('isActiveSeasonalDate', () => {
  it('returns true for active dates', () => {
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-01-25')).toBe(true);
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-01-26')).toBe(true);
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-02-01')).toBe(true);
  });

  it('returns false for non-active dates', () => {
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-01-20')).toBe(false);
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-01-27')).toBe(false);
    expect(isActiveSeasonalDate(mockSeasonalEvent, '2026-02-02')).toBe(false);
  });
});

describe('isSeasonalOnlyDate', () => {
  it('returns true for seasonal-only dates', () => {
    expect(isSeasonalOnlyDate(mockSeasonalEvent, '2026-01-26')).toBe(true);
  });

  it('returns false for active dates that are not seasonal-only', () => {
    expect(isSeasonalOnlyDate(mockSeasonalEvent, '2026-01-25')).toBe(false);
    expect(isSeasonalOnlyDate(mockSeasonalEvent, '2026-02-01')).toBe(false);
  });

  it('returns false for non-active dates', () => {
    expect(isSeasonalOnlyDate(mockSeasonalEvent, '2026-01-20')).toBe(false);
  });

  it('handles empty seasonalOnlyDates array', () => {
    const eventNoSeasonalOnly: SeasonalEvent = {
      ...mockSeasonalEvent,
      seasonalOnlyDates: [],
    };
    expect(isSeasonalOnlyDate(eventNoSeasonalOnly, '2026-01-25')).toBe(false);
  });
});

describe('getNextSeasonalActiveDate', () => {
  it('returns next active date after given date', () => {
    expect(getNextSeasonalActiveDate(mockSeasonalEvent, '2026-01-20')).toBe(
      '2026-01-25',
    );
    expect(getNextSeasonalActiveDate(mockSeasonalEvent, '2026-01-25')).toBe(
      '2026-01-26',
    );
    expect(getNextSeasonalActiveDate(mockSeasonalEvent, '2026-01-27')).toBe(
      '2026-02-01',
    );
  });

  it('returns null when no future active dates', () => {
    expect(getNextSeasonalActiveDate(mockSeasonalEvent, '2026-02-01')).toBe(
      null,
    );
    expect(getNextSeasonalActiveDate(mockSeasonalEvent, '2026-03-01')).toBe(
      null,
    );
  });
});

describe('getSeasonalAvailability', () => {
  it('returns hidden when no event', () => {
    const result = getSeasonalAvailability(null, '2026-01-25');
    expect(result.status).toBe('hidden');
  });

  it('returns hidden when outside visibility window', () => {
    const result = getSeasonalAvailability(mockSeasonalEvent, '2026-01-10');
    expect(result.status).toBe('hidden');
  });

  it('returns active on active dates', () => {
    const result = getSeasonalAvailability(mockSeasonalEvent, '2026-01-25');
    expect(result.status).toBe('active');
    if (result.status === 'active') {
      expect(result.event).toBe(mockSeasonalEvent);
    }
  });

  it('returns visible with next date when in window but not active', () => {
    const result = getSeasonalAvailability(mockSeasonalEvent, '2026-01-20');
    expect(result.status).toBe('visible');
    if (result.status === 'visible') {
      expect(result.event).toBe(mockSeasonalEvent);
      expect(result.nextActiveDate).toBe('2026-01-25');
    }
  });
});

describe('isSeasonalProduct', () => {
  it('returns true for products with seasonal tag', () => {
    expect(isSeasonalProduct(['seasonal', 'roast'])).toBe(true);
    expect(isSeasonalProduct(['Seasonal'])).toBe(true);
    expect(isSeasonalProduct(['SEASONAL-2026'])).toBe(true);
  });

  it('returns false for products without seasonal tag', () => {
    expect(isSeasonalProduct(['fresh', 'roast'])).toBe(false);
    expect(isSeasonalProduct(['frozen'])).toBe(false);
    expect(isSeasonalProduct([])).toBe(false);
  });

  it('handles null/undefined tags', () => {
    expect(isSeasonalProduct([null, 'seasonal', undefined])).toBe(true);
    expect(isSeasonalProduct([null, undefined])).toBe(false);
  });
});

describe('isAlwaysAvailableProduct', () => {
  it('returns true for sauce products', () => {
    expect(isAlwaysAvailableProduct(['sauce'])).toBe(true);
    expect(isAlwaysAvailableProduct([], 'Sauce')).toBe(true);
  });

  it('returns true for add-on products', () => {
    expect(isAlwaysAvailableProduct(['add-on'])).toBe(true);
    expect(isAlwaysAvailableProduct(['addon'])).toBe(true);
    expect(isAlwaysAvailableProduct([], 'Add-on')).toBe(true);
  });

  it('returns false for regular products', () => {
    expect(isAlwaysAvailableProduct(['fresh', 'roast'])).toBe(false);
    expect(isAlwaysAvailableProduct(['seasonal'])).toBe(false);
    expect(isAlwaysAvailableProduct([], 'Meat')).toBe(false);
  });
});

describe('getSeasonalProductStatus', () => {
  describe('on seasonal-only date', () => {
    const seasonalOnlyDate = '2026-01-26';

    it('allows seasonal products', () => {
      const result = getSeasonalProductStatus(
        ['seasonal'],
        seasonalOnlyDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });

    it('blocks non-seasonal, non-addon products', () => {
      const result = getSeasonalProductStatus(
        ['fresh', 'roast'],
        seasonalOnlyDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('seasonal_only');
    });

    it('allows sauce products', () => {
      const result = getSeasonalProductStatus(
        ['sauce'],
        seasonalOnlyDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });

    it('allows add-on products', () => {
      const result = getSeasonalProductStatus(
        ['add-on'],
        seasonalOnlyDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });
  });

  describe('on active date (not seasonal-only)', () => {
    const activeDate = '2026-01-25'; // In activeDates but NOT in seasonalOnlyDates

    it('allows seasonal products', () => {
      const result = getSeasonalProductStatus(
        ['seasonal'],
        activeDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });

    it('allows regular products (NEW BEHAVIOR)', () => {
      const result = getSeasonalProductStatus(
        ['fresh', 'roast'],
        activeDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it('allows sauce products', () => {
      const result = getSeasonalProductStatus(
        ['sauce'],
        activeDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });

    it('allows add-on products', () => {
      const result = getSeasonalProductStatus(
        ['add-on'],
        activeDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });
  });

  describe('on non-active date within visibility window', () => {
    const nonActiveDate = '2026-01-20';

    it('blocks seasonal products', () => {
      const result = getSeasonalProductStatus(
        ['seasonal'],
        nonActiveDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('not_seasonal_date');
    });

    it('allows non-seasonal products', () => {
      const result = getSeasonalProductStatus(
        ['fresh', 'roast'],
        nonActiveDate,
        mockSeasonalEvent,
      );
      expect(result.allowed).toBe(true);
    });
  });

  describe('when no seasonal event', () => {
    it('blocks seasonal products, allows others', () => {
      expect(
        getSeasonalProductStatus(['seasonal'], '2026-01-25', null).allowed,
      ).toBe(false);
      expect(
        getSeasonalProductStatus(['fresh'], '2026-01-25', null).allowed,
      ).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('handles empty seasonalOnlyDates - allows regular products on active dates', () => {
      const eventNoSeasonalOnly: SeasonalEvent = {
        ...mockSeasonalEvent,
        seasonalOnlyDates: [],
      };
      const result = getSeasonalProductStatus(
        ['fresh', 'roast'],
        '2026-01-25', // active date
        eventNoSeasonalOnly,
      );
      expect(result.allowed).toBe(true);
    });
  });
});
