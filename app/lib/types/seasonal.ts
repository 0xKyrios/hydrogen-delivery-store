/**
 * Type definitions for the seasonal products feature.
 *
 * Seasonal products are only purchasable on specific "active" dates (e.g., CNY).
 * During a "visibility window", seasonal products are shown but greyed out
 * if the selected delivery date is not an active date.
 * Outside the visibility window, seasonal products are hidden entirely.
 */

/**
 * A seasonal event configured via Shopify metaobjects.
 * References a collection of products to show during the visibility window.
 */
export interface SeasonalEvent {
  /** Metaobject ID */
  id: string;
  /** Event name (e.g., "CNY 2026") - for admin display */
  name: string;
  /** Section title shown on /products page (e.g., "Lunar New Year Specials") */
  sectionTitle: string;
  /** Handle of the collection to fetch products from */
  collectionHandle: string;
  /** GID of the collection */
  collectionId: string;
  /** First day products become visible (YYYY-MM-DD) */
  visibilityStart: string;
  /** Last day products are visible (YYYY-MM-DD) */
  visibilityEnd: string;
  /** Specific dates when seasonal products can be purchased (YYYY-MM-DD[]) */
  activeDates: string[];
  /** Dates when ONLY seasonal products can be sold - must be subset of activeDates (YYYY-MM-DD[]) */
  seasonalOnlyDates: string[];
  /** Optional description for UI messaging */
  description: string | null;
}

/**
 * Availability status of seasonal products for a given date.
 */
export type SeasonalAvailability =
  | {
      /** It's an active seasonal date - seasonal products purchasable */
      status: 'active';
      event: SeasonalEvent;
    }
  | {
      /** In visibility window but not an active date - show products greyed out */
      status: 'visible';
      event: SeasonalEvent;
      nextActiveDate: string | null;
    }
  | {
      /** No active event - hide seasonal products */
      status: 'hidden';
    };
