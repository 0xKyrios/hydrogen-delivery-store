import type {Storefront} from '@shopify/hydrogen';
import {formatInTimeZone} from 'date-fns-tz';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {ORDER_DEFAULTS} from '~/lib/constants/order';
import {logger} from '~/lib/utils/logger.server';

/**
 * GraphQL query to fetch seasonal_event metaobjects.
 * Returns all configured seasonal events - we filter in JS for the current one.
 */
const SEASONAL_EVENTS_QUERY = `#graphql
  query GetSeasonalEvents {
    metaobjects(first: 20, type: "seasonal_event") {
      nodes {
        id
        type
        name: field(key: "name") { value }
        sectionTitle: field(key: "section_title") { value }
        collection: field(key: "collection") {
          reference {
            ... on Collection {
              id
              handle
            }
          }
        }
        visibilityStart: field(key: "visibility_start") { value }
        visibilityEnd: field(key: "visibility_end") { value }
        activeDates: field(key: "active_dates") { value }
        seasonalOnlyDates: field(key: "seasonal_only_dates") { value }
        description: field(key: "description") { value }
      }
    }
  }
` as const;

const seasonalEventCache = new WeakMap<
  Storefront,
  Promise<SeasonalEvent | null>
>();

/**
 * Shape of a seasonal_event metaobject node from GraphQL
 */
interface SeasonalEventNode {
  id: string;
  name?: {value: string | null} | null;
  sectionTitle?: {value: string | null} | null;
  collection?: {
    reference?: {
      id: string;
      handle: string;
    } | null;
  } | null;
  visibilityStart?: {value: string | null} | null;
  visibilityEnd?: {value: string | null} | null;
  activeDates?: {value: string | null} | null;
  seasonalOnlyDates?: {value: string | null} | null;
  description?: {value: string | null} | null;
}

/**
 * Transform a raw metaobject node into a SeasonalEvent.
 * Returns null if required fields are missing.
 */
function transformSeasonalEvent(node: SeasonalEventNode): SeasonalEvent | null {
  const name = node.name?.value;
  const sectionTitle = node.sectionTitle?.value;
  const collectionRef = node.collection?.reference;
  const visibilityStart = node.visibilityStart?.value;
  const visibilityEnd = node.visibilityEnd?.value;
  const activeDatesRaw = node.activeDates?.value;

  // Validate required fields
  if (
    !name ||
    !sectionTitle ||
    !collectionRef?.id ||
    !collectionRef?.handle ||
    !visibilityStart ||
    !visibilityEnd ||
    !activeDatesRaw
  ) {
    logger.warn(
      `[seasonalEvent] Skipping event ${node.id}: missing required fields`,
      {
        name: !!name,
        sectionTitle: !!sectionTitle,
        collectionId: !!collectionRef?.id,
        collectionHandle: !!collectionRef?.handle,
        visibilityStart: !!visibilityStart,
        visibilityEnd: !!visibilityEnd,
        activeDatesRaw: !!activeDatesRaw,
      },
    );
    return null;
  }

  // Parse active dates (stored as JSON array in Shopify)
  let activeDates: string[];
  try {
    const parsed: unknown = JSON.parse(activeDatesRaw);
    if (!Array.isArray(parsed)) {
      logger.warn(
        `[seasonalEvent] Event ${node.id}: active_dates is not an array`,
      );
      return null;
    }
    activeDates = parsed as string[];
  } catch {
    logger.warn(
      `[seasonalEvent] Event ${node.id}: failed to parse active_dates JSON`,
    );
    return null;
  }

  // Parse seasonalOnlyDates (optional field, defaults to empty array)
  let seasonalOnlyDates: string[] = [];
  const seasonalOnlyDatesRaw = node.seasonalOnlyDates?.value;
  if (seasonalOnlyDatesRaw) {
    try {
      const parsed: unknown = JSON.parse(seasonalOnlyDatesRaw);
      if (Array.isArray(parsed)) {
        seasonalOnlyDates = parsed as string[];
      } else {
        logger.warn(
          `[seasonalEvent] Event ${node.id}: seasonal_only_dates is not an array, ignoring`,
        );
      }
    } catch {
      logger.warn(
        `[seasonalEvent] Event ${node.id}: failed to parse seasonal_only_dates JSON, ignoring`,
      );
    }
  }

  // Validate: seasonalOnlyDates must be subset of activeDates
  const invalidDates = seasonalOnlyDates.filter(
    (date) => !activeDates.includes(date),
  );
  if (invalidDates.length > 0) {
    logger.warn(
      `[seasonalEvent] Event ${node.id}: seasonalOnlyDates contains dates not in activeDates: ${invalidDates.join(', ')}. These will be ignored.`,
    );
    seasonalOnlyDates = seasonalOnlyDates.filter((date) =>
      activeDates.includes(date),
    );
  }

  return {
    id: node.id,
    name,
    sectionTitle,
    collectionHandle: collectionRef.handle,
    collectionId: collectionRef.id,
    visibilityStart,
    visibilityEnd,
    activeDates,
    seasonalOnlyDates,
    description: node.description?.value ?? null,
  };
}

/**
 * Get today's date in YYYY-MM-DD format for filtering.
 * Uses store timezone for consistency.
 */
function getTodayDateString(): string {
  return formatInTimeZone(new Date(), ORDER_DEFAULTS.timeZone, 'yyyy-MM-dd');
}

/**
 * Check if today is within the event's visibility window (inclusive).
 */
function isWithinVisibilityWindow(
  event: SeasonalEvent,
  todayStr: string,
): boolean {
  return todayStr >= event.visibilityStart && todayStr <= event.visibilityEnd;
}

/**
 * Fetch the currently active seasonal event (if any).
 *
 * Returns the first event where today falls within the visibility window.
 * Events are sorted by visibility_start to ensure consistent ordering
 * when visibility windows overlap.
 *
 * Uses CacheLong() since seasonal events are configured in advance.
 * Falls back to null on error to prevent page failures.
 */
export async function getSeasonalEvent(
  storefront: Storefront,
): Promise<SeasonalEvent | null> {
  const cached = seasonalEventCache.get(storefront);
  if (cached) {
    return cached;
  }

  const promise = (async () => {
    try {
      const {metaobjects} = await storefront.query(SEASONAL_EVENTS_QUERY, {
        cache: storefront.CacheLong(),
      });

      if (!metaobjects?.nodes?.length) {
        return null;
      }

      const todayStr = getTodayDateString();
      const nodes = metaobjects.nodes as SeasonalEventNode[];

      // Transform all valid events
      const events = nodes
        .map((node) => transformSeasonalEvent(node))
        .filter((event): event is SeasonalEvent => event !== null);

      // Sort by visibility_start (earliest first)
      events.sort((a, b) => a.visibilityStart.localeCompare(b.visibilityStart));

      // Find first event where today is within visibility window
      const currentEvent = events.find((event) =>
        isWithinVisibilityWindow(event, todayStr),
      );

      return currentEvent ?? null;
    } catch (error) {
      logger.error('[seasonalEvent] Failed to fetch seasonal events:', error);
      // Fail gracefully - don't break the page if metaobjects query fails
      return null;
    }
  })();

  seasonalEventCache.set(storefront, promise);
  return promise;
}

/**
 * Fetch all seasonal events (for admin/debug purposes).
 * Includes past and future events.
 */
export async function getAllSeasonalEvents(
  storefront: Storefront,
): Promise<SeasonalEvent[]> {
  try {
    const {metaobjects} = await storefront.query(SEASONAL_EVENTS_QUERY, {
      cache: storefront.CacheLong(),
    });

    if (!metaobjects?.nodes?.length) {
      return [];
    }

    const nodes = metaobjects.nodes as SeasonalEventNode[];

    return nodes
      .map(transformSeasonalEvent)
      .filter((event): event is SeasonalEvent => event !== null)
      .sort((a, b) => a.visibilityStart.localeCompare(b.visibilityStart));
  } catch (error) {
    logger.error('[seasonalEvent] Failed to fetch all seasonal events:', error);
    return [];
  }
}
