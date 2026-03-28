/**
 * Shared utilities for detecting fresh products
 * Used by both order logic and availability overrides to ensure consistency
 */

import {normalizeTags} from '~/lib/utils/tagUtils';

const FRESH_TAGS = new Set([
  'fresh_roast',
  'fresh',
  'fresh roast',
  'fresh-roast',
  'special',
]);

export {normalizeTags};

/**
 * Check if a tag represents a fresh product
 * Uses word-based matching to catch variations like "fresh beans" or "fresh coffee"
 */
function isFreshTag(tag: string): boolean {
  const normalized = tag.replace(/[-_]+/g, ' ').trim();

  // Match exact tokens or tags containing "fresh" as a separate word
  // We split by space (not regex \b) to avoid false positives like "filter:fresh"
  return (
    FRESH_TAGS.has(tag) ||
    FRESH_TAGS.has(normalized) ||
    normalized.split(' ').includes('fresh')
  );
}

/**
 * Check if a product is fresh based on its tags
 * Returns true if any tag matches fresh criteria
 */
export function isFreshProduct(
  tags: Array<string | null | undefined>,
): boolean {
  return normalizeTags(tags).some(isFreshTag);
}

/**
 * Check if a product tag would match fresh product detection
 * Used for override targeting to ensure consistency with isFreshProduct
 */
export {isFreshTag as isFreshProductTag};

/**
 * Get set of target tags that should be used for fresh product overrides
 * Returns an array of tag patterns that would match fresh products
 */
export function getFreshTargetTags(): string[] {
  return Array.from(FRESH_TAGS);
}
