import {
  ANCHOR_SKU_PREFIX,
  ANCHOR_PRODUCT_HANDLES,
} from '~/lib/config/anchorProducts';

// Attribute keys for identifying add-on types (used for display purposes)
export const BUNDLE_ID_ATTRIBUTE_KEY = '_bundle_id';

/**
 * Native Shopify Bundles line component data structure.
 * These are embedded in ComponentizableCartLine.lineComponents[].
 */
export type CartLineComponentData = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    image?: {
      url: string;
      altText?: string | null;
    } | null;
    product: {
      title: string;
      handle: string;
    };
  };
};

export type CartLineLike = {
  id: string;
  quantity: number;
  merchandise?: {
    id?: string;
    sku?: string | null;
    availableForSale?: boolean;
    product?: {
      id?: string;
      title?: string;
      handle?: string;
      productType?: string;
      tags?: string[];
    };
  };
  attributes: {key: string; value?: string | null}[];
  cost?: {
    totalAmount?: {
      amount: string;
      currencyCode: string;
    };
  };
  // Storefront API 2025-10 nested cart lines support
  parentRelationship?: {
    parent: {
      id: string;
      merchandise?: {id?: string};
    };
  } | null;
  instructions?: {
    canRemove?: boolean;
    canUpdateQuantity?: boolean;
  } | null;
  // Native Shopify Bundles line components (only on ComponentizableCartLine)
  lineComponents?: CartLineComponentData[];
};

/**
 * Check if a cart line is an anchor item (fulfillment method marker)
 * Uses product handle as the primary identifier - all variants of anchor products
 * share the same handle (e.g., 'delivery', 'pick-up')
 * @param line - The cart line to check
 * @returns true if the line is an anchor, false otherwise
 */
export function isAnchorLine(line: CartLineLike): boolean {
  const handle = line.merchandise?.product?.handle;
  if (handle && ANCHOR_PRODUCT_HANDLES.includes(handle as any)) {
    return true;
  }

  // Fallback: check SKU prefix for edge cases where handle isn't populated
  return !!line.merchandise?.sku?.startsWith(ANCHOR_SKU_PREFIX);
}

/**
 * Check if a cart line is a child item (has a parent relationship)
 * @param line - The cart line to check
 * @returns true if the line has a parent, false otherwise
 */
export function isChildLine(line: CartLineLike): boolean {
  return !!line.parentRelationship?.parent?.id;
}

/**
 * Check if a cart line is an add-on item (custom add-on system with _bundle_id attribute)
 * Add-ons are distinguished from native bundle components by having the _bundle_id attribute
 * @param line - The cart line to check
 * @returns true if the line is an add-on, false otherwise
 */
export function isAddonLine(line: CartLineLike): boolean {
  // A line is an add-on if it has a parent, has a non-zero price, AND has the _bundle_id attribute
  // Native bundle components don't have the _bundle_id attribute
  const isPaid = Number(line.cost?.totalAmount?.amount ?? '0') > 0;
  const hasBundleIdAttribute = line.attributes?.some(
    (attr) => attr.key === BUNDLE_ID_ATTRIBUTE_KEY,
  );
  return isChildLine(line) && isPaid && hasBundleIdAttribute;
}

/**
 * Check if a cart line is a complimentary add-on item (custom add-on system)
 * Complimentary add-ons are free add-ons that have the _bundle_id attribute
 * @param line - The cart line to check
 * @returns true if the line is a complimentary add-on, false otherwise
 */
export function isComplimentaryAddonLine(line: CartLineLike): boolean {
  // A line is complimentary if it has a parent, has a zero price, AND has the _bundle_id attribute
  // Native bundle components don't have the _bundle_id attribute
  const isFree = Number(line.cost?.totalAmount?.amount ?? '0') === 0;
  const hasBundleIdAttribute = line.attributes?.some(
    (attr) => attr.key === BUNDLE_ID_ATTRIBUTE_KEY,
  );
  return isChildLine(line) && isFree && hasBundleIdAttribute;
}

/**
 * Check if a cart line is any type of add-on (paid or complimentary)
 * @param line - The cart line to check
 * @returns true if the line is any add-on type, false otherwise
 */
export function isAnyAddonLine(line: CartLineLike): boolean {
  return isAddonLine(line) || isComplimentaryAddonLine(line);
}

/**
 * Check if a cart line is a native bundle component (from Shopify Bundles app)
 * Native bundle components have a parent relationship but NO _bundle_id attribute
 * @param line - The cart line to check
 * @returns true if the line is a native bundle component, false otherwise
 */
export function isBundleComponentLine(line: CartLineLike): boolean {
  const hasBundleIdAttribute = line.attributes?.some(
    (attr) => attr.key === BUNDLE_ID_ATTRIBUTE_KEY,
  );
  // Native bundle component: has parent but NO _bundle_id attribute
  return isChildLine(line) && !hasBundleIdAttribute;
}

/**
 * Group cart lines by parent-child relationships (Storefront API 2025-10).
 *
 * Uses native `parentRelationship` field to group lines:
 * - Parent lines (no parentRelationship) are grouped with their children
 * - Child lines are grouped under their parent's line ID
 * - Standalone lines (no parent relationship) are placed in their own group
 *
 * @param lines - Array of cart lines to group
 * @returns Map of group IDs to arrays of cart lines (parent line ID as key)
 */
export function groupCartLines<T extends CartLineLike>(
  lines: T[],
): Map<string, T[]> {
  const groups = new Map<string, T[]>();

  // First pass: identify all parent line IDs that have children
  const parentLineIds = new Set<string>();
  for (const line of lines) {
    const parentId = line.parentRelationship?.parent?.id;
    if (parentId) {
      parentLineIds.add(parentId);
    }
  }

  // Second pass: group lines
  for (const line of lines) {
    const parentId = line.parentRelationship?.parent?.id;

    if (parentId) {
      // This is a child line - group under parent's line ID
      const group = groups.get(parentId) ?? [];
      group.push(line);
      groups.set(parentId, group);
    } else if (parentLineIds.has(line.id)) {
      // This is a parent line (has children pointing to it)
      const group = groups.get(line.id) ?? [];
      // Insert parent at the beginning of the group
      group.unshift(line);
      groups.set(line.id, group);
    } else {
      // Standalone line - use its own ID as group key
      groups.set(line.id, [line]);
    }
  }

  return groups;
}

/**
 * Get the main product line from a group of cart lines
 * The main line is any line that is not an add-on and not an anchor
 * @param lines - Array of cart lines in a group
 * @returns The main cart line, or undefined if none found
 */
export function getMainLineFromGroup<T extends CartLineLike>(
  lines: T[],
): T | undefined {
  return lines.find((line) => !isAnyAddonLine(line) && !isAnchorLine(line));
}

/**
 * Get all add-on lines from a group of cart lines (paid add-ons only)
 * @param lines - Array of cart lines in a group
 * @returns Array of add-on cart lines
 */
export function getAddonLinesFromGroup<T extends CartLineLike>(
  lines: T[],
): T[] {
  return lines.filter((line) => isAddonLine(line));
}

/**
 * Get all complimentary add-on lines from a group of cart lines
 * @param lines - Array of cart lines in a group
 * @returns Array of complimentary add-on cart lines
 */
export function getComplimentaryLinesFromGroup<T extends CartLineLike>(
  lines: T[],
): T[] {
  return lines.filter((line) => isComplimentaryAddonLine(line));
}

/**
 * Get all native bundle component lines from a group of cart lines (Shopify Bundles app)
 * @param lines - Array of cart lines in a group
 * @returns Array of native bundle component cart lines
 */
export function getBundleComponentLinesFromGroup<T extends CartLineLike>(
  lines: T[],
): T[] {
  return lines.filter((line) => isBundleComponentLine(line));
}
