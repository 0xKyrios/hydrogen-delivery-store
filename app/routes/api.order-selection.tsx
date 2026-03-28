import type {Route} from './+types/api.order-selection';
import type {
  CartConflictLine,
  OrderSelection,
  FulfillmentMethod,
} from '~/lib/types/order';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {groupCartLines, isAnchorLine} from '~/lib/cart-groups';
import {
  serializeOrderCookie,
  parseOrderCookie,
} from '~/lib/utils/orderCookie.server';
import {
  validateOrderSelectionRequest,
  sanitizeSelectionForCookie,
} from '~/lib/utils/orderSelectionValidation.server';
import {parseProductMetafields} from '~/lib/utils/metafields.server';
import {calculateAvailability} from '~/lib/utils/availability.server';
import {getAvailabilityOverrides} from '~/lib/services/availabilityOverrides.server';
import {getSeasonalEvent} from '~/lib/services/seasonalEvent.server';
import {
  fetchDeliveryVariants,
  isDeliveryDateFull,
} from '~/lib/utils/deliveryVariants';
import {ensureAnchorLine} from '~/lib/utils/cartAnchor.server';

export async function action({request, context}: Route.ActionArgs) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', {status: 405});
  }

  try {
    const body = (await request.json()) as unknown;
    const force =
      typeof body === 'object' && body !== null && 'force' in body
        ? Boolean((body as {force?: unknown}).force)
        : false;
    const selectionPayload =
      typeof body === 'object' && body !== null && 'selection' in body
        ? (body as {selection: unknown}).selection
        : body;

    // Get previous selection for context
    const orderCookieResult = await parseOrderCookie(request);
    const previousSelection = orderCookieResult.selection;

    // Validate request body
    const validation = validateOrderSelectionRequest(
      selectionPayload,
      previousSelection || undefined,
    );

    if (!validation.success) {
      return new Response(
        JSON.stringify({
          success: false,
          fieldErrors: validation.errors,
        }),
        {
          status: 422,
          headers: {'Content-Type': 'application/json'},
        },
      );
    }

    // Sanitize selection for cookie storage
    const sanitizedSelection = sanitizeSelectionForCookie(validation.selection);

    const deliveryVariantMap = await fetchDeliveryVariants(
      context.storefront,
      'delivery',
      {noCache: true},
    );
    if (
      sanitizedSelection.method === 'delivery' &&
      sanitizedSelection.date &&
      isDeliveryDateFull(sanitizedSelection.date, deliveryVariantMap)
    ) {
      return new Response(
        JSON.stringify({
          success: false,
          fieldErrors: {date: 'delivery_full'},
        }),
        {
          status: 422,
          headers: {'Content-Type': 'application/json'},
        },
      );
    }

    const [overrides, seasonalEvent, cartData] = await Promise.all([
      getAvailabilityOverrides(context.storefront),
      getSeasonalEvent(context.storefront),
      context.cart.get(),
    ]);
    const conflicts = findCartConflicts(
      cartData,
      sanitizedSelection,
      overrides,
      seasonalEvent,
    );

    if (conflicts.length > 0 && !force) {
      return new Response(
        JSON.stringify({
          success: false,
          type: 'conflict',
          conflicts,
          selection: sanitizedSelection,
        }),
        {
          status: 409,
          headers: {'Content-Type': 'application/json'},
        },
      );
    }

    if (conflicts.length > 0 && force) {
      const lineIdsToRemove = getRemovalLineIds(cartData, conflicts);
      if (lineIdsToRemove.length > 0) {
        const removalResult = await removeLinesWithConflictHandling(
          context.cart,
          lineIdsToRemove,
        );
        if (!removalResult.success) {
          const refreshedCart = await context.cart.get();
          const refreshedConflicts = findCartConflicts(
            refreshedCart,
            sanitizedSelection,
            overrides,
            seasonalEvent,
          );
          return new Response(
            JSON.stringify({
              success: false,
              type: 'conflict',
              conflicts: refreshedConflicts,
              selection: sanitizedSelection,
            }),
            {
              status: 409,
              headers: {'Content-Type': 'application/json'},
            },
          );
        }
      }
    }

    const freshCartData = await context.cart.get();

    const anchorResult = sanitizedSelection.method
      ? await syncAnchorLine(
          context.cart,
          sanitizedSelection.method as FulfillmentMethod,
          sanitizedSelection.date,
          deliveryVariantMap,
          freshCartData?.lines?.nodes ?? [],
        )
      : {skipped: false};

    // Serialize and set cookie
    const cookie = serializeOrderCookie(sanitizedSelection);

    return new Response(
      JSON.stringify({
        success: true,
        selection: sanitizedSelection,
        ...(anchorResult.skipped && {
          warning: 'Anchor sync skipped - will retry on next cart action',
        }),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': cookie,
        },
      },
    );
  } catch (error) {
    console.error('Order selection API error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        fieldErrors: {general: 'Internal server error'},
      }),
      {
        status: 500,
        headers: {'Content-Type': 'application/json'},
      },
    );
  }
}

function findCartConflicts(
  cart: any,
  selection: OrderSelection,
  overrides: Awaited<ReturnType<typeof getAvailabilityOverrides>>,
  seasonalEvent: SeasonalEvent | null,
): CartConflictLine[] {
  if (!cart?.lines?.nodes?.length) return [];
  if (!selection.date) return [];

  return (cart?.lines?.nodes ?? []).reduce(
    (acc: CartConflictLine[], line: any) => {
      // Skip anchor products - they're system products for enforcing fulfillment method
      if (isAnchorLine(line)) {
        return acc;
      }

      const product = line.merchandise?.product;
      if (!product) {
        return acc;
      }

      const tags = product.tags ?? [];
      // productType is not available on cart line product, but we can infer from tags
      const metafields = parseProductMetafields(product);
      const availability = calculateAvailability(
        selection,
        metafields.blackoutDates || undefined,
        tags,
        overrides,
        seasonalEvent,
        undefined, // productType not available on cart product
      );

      if (!availability.available) {
        acc.push({
          lineId: line.id,
          title: product.title || line.merchandise?.title || 'Cart item',
          quantity: line.quantity ?? 0,
          reason: availability.reason,
          variantTitle: line.merchandise?.title || '',
          selectedOptions: line.merchandise?.selectedOptions || [],
          productTitle: product.title || '',
        });
      }

      return acc;
    },
    [],
  );
}

function getRemovalLineIds(cart: any, conflicts: CartConflictLine[]): string[] {
  if (!cart?.lines?.nodes?.length || conflicts.length === 0) {
    return conflicts.map((conflict) => conflict.lineId);
  }

  const conflictLineIds = new Set(conflicts.map((conflict) => conflict.lineId));
  const lineIdsToRemove = new Set<string>();
  const groupedLines = groupCartLines(cart.lines.nodes);

  for (const lines of groupedLines.values()) {
    if (lines.some((line) => conflictLineIds.has(line.id))) {
      for (const line of lines) {
        lineIdsToRemove.add(line.id);
      }
    }
  }

  if (lineIdsToRemove.size === 0) {
    for (const conflict of conflicts) {
      lineIdsToRemove.add(conflict.lineId);
    }
  }

  return Array.from(lineIdsToRemove);
}

type CartApiError = {
  message: string;
  field?: string[];
  code?: string;
};

type RemoveLinesResult = {
  success: boolean;
  errors?: CartApiError[];
};

type AnchorSyncResult = {
  skipped: boolean;
};

async function syncAnchorLine(
  cart: Route.ActionArgs['context']['cart'],
  method: FulfillmentMethod,
  date: string | null,
  deliveryVariantMap: Awaited<ReturnType<typeof fetchDeliveryVariants>>,
  cartLines: any[],
): Promise<AnchorSyncResult> {
  try {
    const result = await ensureAnchorLine(
      cart,
      {
        method,
        date,
        deliveryVariantMap,
      },
      cartLines,
    );
    return {skipped: result.skipped ?? false};
  } catch (error) {
    console.error(
      '[order-selection] Anchor sync failed, will retry on next cart action:',
      error,
    );
    return {skipped: true};
  }
}

function hasCartUserErrors(
  result: unknown,
): result is {errors: CartApiError[]} {
  return (
    result !== null &&
    typeof result === 'object' &&
    'errors' in result &&
    Array.isArray(result.errors) &&
    result.errors.length > 0
  );
}

function isCartConflictError(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.message.toLowerCase().includes('cart conflicted')
  );
}

async function removeLinesWithConflictHandling(
  cart: Route.ActionArgs['context']['cart'],
  lineIds: string[],
): Promise<RemoveLinesResult> {
  try {
    const result = await cart.removeLines(lineIds);

    if (hasCartUserErrors(result)) {
      console.error(
        '[order-selection] cartLinesRemove silent failures:',
        result.errors,
      );
      return {success: false, errors: result.errors};
    }

    return {success: true};
  } catch (error) {
    if (!isCartConflictError(error)) {
      throw error;
    }
    console.error('[order-selection] cartLinesRemove conflict:', error);
    return {
      success: false,
      errors: [{message: (error as Error).message}],
    };
  }
}
