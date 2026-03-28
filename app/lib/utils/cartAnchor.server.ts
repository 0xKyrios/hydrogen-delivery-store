import type {FulfillmentMethod} from '~/lib/types/order';
import {ANCHOR_PRODUCTS} from '~/lib/config/anchorProducts';
import {isAnchorLine} from '~/lib/cart-groups';
import type {DeliveryVariantMap} from '~/lib/utils/deliveryVariants';
import {getDeliveryVariantForDate} from '~/lib/utils/deliveryVariants';
import {logger} from '~/lib/utils/logger.server';

const MAX_RETRY_ATTEMPTS = 2;
const RETRY_DELAY_MS = 100;

// Cart lines can be CartLine or ComponentizableCartLine types from Hydrogen.
// Using 'any' allows both types to work without complex union type narrowing.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CartLine = any;

interface AnchorLineOptions {
  method: FulfillmentMethod;
  date?: string | null;
  deliveryVariantMap?: DeliveryVariantMap;
}

/**
 * Find existing anchor in cart
 */
export function findAnchorLine(cartLines: CartLine[]): CartLine | undefined {
  return cartLines.find(isAnchorLine);
}

function resolveAnchorVariantId(options: AnchorLineOptions): string | null {
  const {method, date, deliveryVariantMap} = options;

  // For pickup, always use hardcoded variant
  if (method === 'pickup') {
    return ANCHOR_PRODUCTS[method].variantId;
  }

  // For delivery, try to get variant from the map
  if (deliveryVariantMap && Object.keys(deliveryVariantMap).length > 0) {
    const deliveryVariant = getDeliveryVariantForDate(
      date ?? null,
      deliveryVariantMap,
    );
    if (deliveryVariant) {
      return deliveryVariant.variantId;
    }
  }

  // No valid delivery variant found - return null to signal caller should skip anchor sync
  // This can happen if the delivery product is missing or Storefront API returned an error
  return null;
}

async function addLineWithRetry(
  cart: {
    addLines: (
      lines: Array<{merchandiseId: string; quantity: number}>,
    ) => Promise<unknown>;
  },
  merchandiseId: string,
  attempts = MAX_RETRY_ATTEMPTS,
): Promise<void> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const result = await cart.addLines([{merchandiseId, quantity: 1}]);

      if (result && typeof result === 'object' && 'userErrors' in result) {
        const userErrors = (result as {userErrors?: Array<{message: string}>})
          .userErrors;
        if (userErrors && userErrors.length > 0) {
          const errorMessages = userErrors.map((e) => e.message).join(', ');
          throw new Error(`Failed to add anchor line: ${errorMessages}`);
        }
      }

      return;
    } catch (error) {
      if (attempt === attempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

export async function ensureAnchorLine(
  cart: {
    addLines: (
      lines: Array<{merchandiseId: string; quantity: number}>,
    ) => Promise<unknown>;
    removeLines: (lineIds: string[]) => Promise<unknown>;
  },
  options: AnchorLineOptions,
  cartLines: CartLine[],
): Promise<{success: boolean; skipped?: boolean}> {
  const {method, date, deliveryVariantMap} = options;
  const existingAnchor = findAnchorLine(cartLines);

  const targetVariantId = resolveAnchorVariantId({
    method,
    date,
    deliveryVariantMap,
  });

  // If no valid variant found (e.g., delivery product missing), skip anchor sync
  if (!targetVariantId) {
    logger.warn(
      '[cartAnchor] No valid delivery variant available, skipping anchor sync',
    );
    return {success: true, skipped: true};
  }

  const isWrongMethod =
    existingAnchor &&
    !existingAnchor.merchandise.sku?.startsWith(
      `METHOD-${method.toUpperCase()}`,
    );
  const isWrongVariant =
    existingAnchor && existingAnchor.merchandise.id !== targetVariantId;

  if (isWrongMethod || isWrongVariant) {
    if (existingAnchor) {
      await cart.removeLines([existingAnchor.id]);
    }
    await addLineWithRetry(cart, targetVariantId);
    return {success: true};
  }

  const hasCorrectAnchor =
    existingAnchor && existingAnchor.merchandise.id === targetVariantId;

  if (!hasCorrectAnchor) {
    await addLineWithRetry(cart, targetVariantId);
  }

  return {success: true};
}

export async function ensureAnchorLineLegacy(
  cart: {
    addLines: (
      lines: Array<{merchandiseId: string; quantity: number}>,
    ) => Promise<unknown>;
    removeLines: (lineIds: string[]) => Promise<unknown>;
  },
  method: FulfillmentMethod,
  cartLines: CartLine[],
): Promise<void> {
  await ensureAnchorLine(cart, {method}, cartLines);
}
