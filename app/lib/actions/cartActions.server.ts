import {data} from 'react-router';
import type {CartQueryDataReturn, Storefront} from '@shopify/hydrogen';
import type {CartBuyerIdentityInput} from '@shopify/hydrogen/storefront-api-types';
import type {CartApiMutationFragment} from 'storefrontapi.generated';
import type {OrderSelection} from '~/lib/types/order';
import {
  normalizeSelectionInput,
  validateSelection,
} from '~/lib/utils/orderSelectionValidation';
import type {AvailabilityOverride} from '~/lib/availability';
import {addCartLinesWithParent} from '~/lib/cart/addCartLinesWithParent.server';
import {getCartCleanupTargets} from '~/lib/cart/cartCleanup.server';
import {validateCart} from '~/lib/utils/cartValidation.server';
import {
  updateCartAttributes,
  updateCartDeliveryPreference,
} from '~/lib/utils/cartAttributes.server';
import {ensureAnchorLine} from '~/lib/utils/cartAnchor.server';
import type {CartWarningInput} from '~/lib/utils/cartWarnings';
import {
  getLineIdsForWarningTargets,
  getOutOfStockLineIds,
  isCartConflictError,
  mergeWarnings,
  OUT_OF_STOCK_WARNING_CODE,
} from '~/lib/services/cartLineHelpers.server';
import {
  fetchDeliveryVariants,
  isDeliveryDateFull,
} from '~/lib/utils/deliveryVariants';
import {logger} from '~/lib/utils/logger.server';

interface CartAction {
  getCartId: () => string | undefined;
  setCartId: (cartId: string) => Headers;
  removeLines: (lineIds: string[]) => Promise<CartQueryDataReturn>;
  get: () => Promise<CartQueryDataReturn['cart'] | null>;
  addLines: (
    lines: Array<{merchandiseId: string; quantity: number}>,
  ) => Promise<CartQueryDataReturn>;
  updateLines: (
    lines: Array<{id: string; quantity: number}>,
  ) => Promise<CartQueryDataReturn>;
  updateDiscountCodes: (
    discountCodes: string[],
  ) => Promise<CartQueryDataReturn>;
  updateBuyerIdentity: (
    buyerIdentity: CartBuyerIdentityInput,
  ) => Promise<CartQueryDataReturn>;
  addGiftCardCodes: (codes: string[]) => Promise<GiftCardMutationResult>;
  removeGiftCardCodes: (codes: string[]) => Promise<GiftCardMutationResult>;
}

type GiftCardMutationResult = {
  cart: CartApiMutationFragment | null;
  userErrors: Array<{
    field?: string[] | null;
    message: string;
    code?: string | null;
  }>;
  warnings: Array<{code: string; message: string; target?: string | null}>;
};

const createWarning = (code: string, message: string): CartWarningInput => ({
  code,
  message,
});

function isCompleteSelection(
  selection: OrderSelection | null,
): selection is OrderSelection {
  return Boolean(selection?.method && selection?.date && selection?.slot);
}

function parseSelectionFromFormData(formData: FormData): OrderSelection | null {
  const selectionJson = formData.get('selection');
  if (typeof selectionJson !== 'string') return null;

  try {
    const parsed = JSON.parse(selectionJson) as Partial<OrderSelection>;
    // Normalize to sanitize invalid method/slot/date values (same as cookie flow)
    const normalized = normalizeSelectionInput(parsed);
    if (!isCompleteSelection(normalized)) return null;

    // Validate business rules (cutoff time, date not in past) - matches cookie parsing path
    const validation = validateSelection(normalized, {mode: 'complete'});
    if (!validation.isValid) {
      logger.warn('[cart] Form data selection failed validation', {
        errors: validation.errors,
        fieldErrors: validation.fieldErrors,
      });
      return null;
    }

    return normalized;
  } catch {
    return null;
  }
}

interface CartAttributesVerification {
  isValid: boolean;
  missing: string[];
}

function verifyCartAttributes(
  cart: CartQueryDataReturn['cart'] | null,
): CartAttributesVerification {
  const attributes = cart?.attributes ?? [];
  const requiredKeys = [
    'order_fulfillment_method',
    'order_delivery_date',
    'order_delivery_slot',
  ];

  const missing = requiredKeys.filter(
    (key) => !attributes.some((a) => a.key === key && a.value),
  );

  return {
    isValid: missing.length === 0,
    missing,
  };
}

export async function handleUpdateAttributesAndCheckout({
  formData,
  cart,
  storefront,
  availabilityOverrides,
  orderSelection,
}: {
  formData: FormData;
  cart: CartAction;
  storefront: Storefront;
  availabilityOverrides: AvailabilityOverride[];
  orderSelection: OrderSelection | null;
}) {
  const initialCart = await cart.get();
  if (!initialCart?.id) {
    throw new Error('No cart found');
  }

  const cartId = initialCart.id;

  // Prefer form data (reflects user's current UI state) over cookie (may be stale during race)
  // This handles the case where user changes selection and clicks checkout before cookie update lands
  const formDataSelection = parseSelectionFromFormData(formData);
  const selection = isCompleteSelection(formDataSelection)
    ? formDataSelection
    : orderSelection;

  if (!isCompleteSelection(selection)) {
    logger.warn('[cart] Checkout attempted with incomplete selection', {
      cartId,
      hasFormData: !!formDataSelection,
      hasCookie: !!orderSelection,
    });
    return data(
      {
        cart: initialCart,
        errors: [],
        warnings: [
          createWarning(
            'INCOMPLETE_SELECTION',
            'Please complete your delivery details before checkout',
          ),
        ],
        analytics: {cartId},
      },
      {status: 400},
    );
  }

  // Compare form data selection with cookie selection to detect stale cookie
  if (formDataSelection && orderSelection) {
    const formMatchesCookie =
      formDataSelection.method === orderSelection.method &&
      formDataSelection.date === orderSelection.date &&
      formDataSelection.slot === orderSelection.slot;
    if (!formMatchesCookie) {
      logger.info('[cart] Form data differs from cookie (using form data)', {
        cartId,
        formData: {
          method: formDataSelection.method,
          date: formDataSelection.date,
          slot: formDataSelection.slot,
        },
        cookie: {
          method: orderSelection.method,
          date: orderSelection.date,
          slot: orderSelection.slot,
        },
      });
    }
  } else if (formDataSelection && !orderSelection) {
    logger.info('[cart] Using form data (cookie missing)', {
      cartId,
      method: formDataSelection.method,
      date: formDataSelection.date,
      slot: formDataSelection.slot,
    });
  }
  const deliveryVariantMap = await fetchDeliveryVariants(
    storefront,
    'delivery',
    {noCache: true},
  );

  // Check if delivery date is full
  if (
    selection.method === 'delivery' &&
    selection.date &&
    isDeliveryDateFull(selection.date, deliveryVariantMap)
  ) {
    return data(
      {
        cart: initialCart,
        errors: [],
        warnings: [
          createWarning(
            'DELIVERY_FULL',
            'Selected delivery date is no longer available',
          ),
        ],
        analytics: {cartId},
      },
      {status: 400},
    );
  }

  // Handle cleanup targets (expired delivery items, etc.)
  const cleanupTargets = getCartCleanupTargets(
    initialCart,
    deliveryVariantMap,
    selection,
  );
  if (cleanupTargets.lineIds.length > 0) {
    const {result, conflict} = await removeLinesWithConflictHandling(
      cart,
      cleanupTargets.lineIds,
      initialCart,
    );
    const updatedCartId = result?.cart?.id;
    const headers = updatedCartId
      ? cart.setCartId(result.cart.id)
      : new Headers();
    const warnings = conflict
      ? [
          createWarning(
            'CART_CONFLICT',
            'Your cart was updated in another request. Please try again.',
          ),
        ]
      : mergeWarnings(cleanupTargets.warnings, result.warnings);

    return data(
      {
        cart: result.cart,
        errors: result.errors,
        warnings,
        analytics: {cartId: updatedCartId},
      },
      {status: 400, headers},
    );
  }

  // Validate cart before proceeding
  const validationError = validateCart(
    initialCart,
    selection,
    availabilityOverrides,
    deliveryVariantMap,
  );
  if (validationError) {
    return data(
      {
        cart: initialCart,
        errors: [],
        warnings: [
          createWarning('CART_VALIDATION_ERROR', validationError.message),
        ],
        analytics: {cartId},
      },
      {status: 400},
    );
  }

  // Update cart attributes and delivery preference
  try {
    await Promise.all([
      selection.method
        ? updateCartDeliveryPreference(storefront, cartId, selection.method)
        : Promise.resolve(),
      updateCartAttributes(storefront, cartId, selection),
    ]);
  } catch (error) {
    logger.error(
      '[cart] Failed to update cart attributes or delivery preference',
      error,
      {cartId},
    );
    return data(
      {
        cart: initialCart,
        errors: [],
        warnings: [
          createWarning(
            'CART_UPDATE_ERROR',
            error instanceof Error
              ? error.message
              : 'Failed to update cart attributes',
          ),
        ],
        analytics: {cartId},
      },
      {status: 400},
    );
  }

  // Sync anchor line if fulfillment method is selected
  if (selection.method) {
    const cartAfterAttributes = await cart.get();
    try {
      await ensureAnchorLine(
        cart,
        {
          method: selection.method,
          date: selection.date,
          deliveryVariantMap,
        },
        cartAfterAttributes?.lines?.nodes ?? [],
      );
    } catch (error) {
      logger.error('[cart] Failed to sync anchor line', error, {cartId});
      return data(
        {
          cart: cartAfterAttributes ?? initialCart,
          errors: [],
          warnings: [
            createWarning(
              'CART_VALIDATION_ERROR',
              'Unable to update delivery surcharge. Please try again.',
            ),
          ],
          analytics: {cartId},
        },
        {status: 400},
      );
    }
  }

  // Fetch fresh cart data after all mutations to get valid checkout URL
  // This ensures the checkoutUrl has a valid key parameter after cart modifications
  const finalCart = await cart.get();

  // Verify cart attributes were saved (catches silent failures in cartAttributesUpdate)
  const attributeCheck = verifyCartAttributes(finalCart);
  if (!attributeCheck.isValid) {
    logger.error('[cart] Cart attributes not saved after update', {
      cartId,
      missingAttributes: attributeCheck.missing,
      attributeKeys: finalCart?.attributes?.map((a) => a.key),
      expectedMethod: selection.method,
      expectedDate: selection.date,
      expectedSlot: selection.slot,
    });
    return data(
      {
        cart: finalCart ?? initialCart,
        errors: [],
        warnings: [
          createWarning(
            'CART_UPDATE_ERROR',
            'Unable to save delivery details. Please try again.',
          ),
        ],
        analytics: {cartId},
      },
      {status: 400},
    );
  }

  const checkoutUrl = finalCart?.checkoutUrl;
  if (!checkoutUrl) {
    throw new Error('No checkout URL found');
  }

  return data(null, {
    status: 303,
    headers: {Location: checkoutUrl},
  });
}

export async function handleRemoveFreshItems({
  formData,
  cart,
}: {
  formData: FormData;
  cart: CartAction;
}) {
  const lineIdsStr = formData.get('lineIds');
  if (typeof lineIdsStr === 'string') {
    let lineIds: string[];
    try {
      lineIds = JSON.parse(lineIdsStr) as string[];
    } catch {
      throw new Error('Invalid lineIds');
    }
    const {result} = await removeLinesWithConflictHandling(cart, lineIds);
    const cartId = result?.cart?.id;
    const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
    return data(
      {
        cart: result.cart,
        errors: result.errors,
        warnings: result.warnings,
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }
  throw new Error('Invalid lineIds');
}

export async function handleAddGiftCard({
  formData,
  cart,
}: {
  formData: FormData;
  cart: CartAction;
}) {
  const giftCardCode = formData.get('giftCardCode');
  if (typeof giftCardCode !== 'string' || !giftCardCode.trim()) {
    throw new Error('Invalid giftCardCode');
  }

  const trimmedCode = giftCardCode.trim();
  const existingCart = await cart.get();
  const existingGiftCardIds = new Set(
    existingCart?.appliedGiftCards?.map((giftCard) => giftCard.id) ?? [],
  );

  if (existingGiftCardIds.size > 0) {
    return data(
      {
        cart: existingCart,
        errors: [],
        warnings: [],
        giftCardError:
          'Remove the existing gift card before applying another one.',
        analytics: {cartId: existingCart?.id ?? null},
      },
      {status: 200},
    );
  }

  const addResult = await cart.addGiftCardCodes([trimmedCode]);
  const cartId = (addResult.cart as {id?: string} | null)?.id;
  const headers = cartId ? cart.setCartId(cartId) : new Headers();

  let giftCardError = addResult.userErrors?.[0]?.message ?? null;

  if (!giftCardError) {
    const nextGiftCardIds =
      addResult.cart?.appliedGiftCards?.map((giftCard) => giftCard.id) ?? [];
    const hasNewGiftCard = nextGiftCardIds.some(
      (giftCardId) => !existingGiftCardIds.has(giftCardId),
    );

    if (!hasNewGiftCard) {
      giftCardError = 'Gift card code not recognized';
    }
  }

  return data(
    {
      cart: addResult.cart,
      errors: addResult.userErrors,
      warnings: addResult.warnings,
      giftCardError,
      analytics: {cartId},
    },
    {status: 200, headers},
  );
}

export async function handleRemoveGiftCard({
  formData,
  cart,
}: {
  formData: FormData;
  cart: CartAction;
}) {
  const giftCardId = formData.get('giftCardId');
  if (typeof giftCardId === 'string') {
    const removeResult = await cart.removeGiftCardCodes([giftCardId]);
    const cartId = (removeResult.cart as {id?: string} | null)?.id;
    const headers = cartId ? cart.setCartId(cartId) : new Headers();
    return data(
      {
        cart: removeResult.cart,
        errors: removeResult.userErrors,
        warnings: removeResult.warnings,
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }
  throw new Error('Invalid giftCardId');
}

export async function handleApplyDiscountOrGiftcard({
  formData,
  cart,
}: {
  formData: FormData;
  cart: CartAction;
}) {
  const code = formData.get('code');
  if (typeof code !== 'string' || !code.trim()) {
    throw new Error('Invalid code');
  }

  const trimmedCode = code.trim();
  const existingCart = await cart.get();

  const existingDiscountCodes = new Set(
    existingCart?.discountCodes
      ?.filter((discount) => discount.applicable)
      .map((discount) => discount.code) ?? [],
  );
  const existingGiftCardCount = existingCart?.appliedGiftCards?.length ?? 0;

  if (existingGiftCardCount > 0) {
    const cartId = (existingCart as {id?: string} | null)?.id;
    const headers = cartId ? cart.setCartId(cartId) : new Headers();

    return data(
      {
        cart: existingCart,
        errors: [],
        warnings: [],
        codeError: 'Remove the existing gift card before applying another one.',
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }

  const discountCodes = [...existingDiscountCodes, trimmedCode];
  const discountResult = await cart.updateDiscountCodes(discountCodes);

  const nextApplicableDiscountCodes = new Set(
    discountResult.cart?.discountCodes
      ?.filter((discount) => discount.applicable)
      .map((discount) => discount.code) ?? [],
  );
  const hasNewDiscount = [...nextApplicableDiscountCodes].some(
    (discountCode) => !existingDiscountCodes.has(discountCode),
  );

  if (hasNewDiscount) {
    const cartId = (discountResult.cart as {id?: string} | null)?.id;
    const headers = cartId ? cart.setCartId(cartId) : new Headers();
    return data(
      {
        cart: discountResult.cart,
        errors: discountResult.userErrors,
        warnings: discountResult.warnings,
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }

  const discountWarning = discountResult.warnings?.find((warning) =>
    warning.code.startsWith('DISCOUNT_'),
  );
  const addedButNotApplicable = discountResult.cart?.discountCodes?.find(
    (d) => d.code.toLowerCase() === trimmedCode.toLowerCase() && !d.applicable,
  );

  const isSpecificDiscountError =
    discountWarning &&
    discountWarning.code !== 'DISCOUNT_NOT_FOUND' &&
    discountWarning.code !== 'DISCOUNT_CODE_NOT_HONOURED';

  if (isSpecificDiscountError) {
    const cartId = (discountResult.cart as {id?: string} | null)?.id;
    const headers = cartId ? cart.setCartId(cartId) : new Headers();
    const codeError =
      discountWarning?.message ||
      discountResult.userErrors?.[0]?.message ||
      'This discount code is not valid for your cart';

    return data(
      {
        cart: discountResult.cart,
        errors: discountResult.userErrors,
        warnings: discountResult.warnings,
        codeError,
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }

  const giftCardResult = await cart.addGiftCardCodes([trimmedCode]);
  const cartId = (giftCardResult.cart as {id?: string} | null)?.id;
  const headers = cartId ? cart.setCartId(cartId) : new Headers();

  const nextGiftCardCount = giftCardResult.cart?.appliedGiftCards?.length ?? 0;
  const hasNewGiftCard = nextGiftCardCount > existingGiftCardCount;

  if (hasNewGiftCard) {
    return data(
      {
        cart: giftCardResult.cart,
        errors: giftCardResult.userErrors,
        warnings: giftCardResult.warnings,
        analytics: {cartId},
      },
      {status: 200, headers},
    );
  }

  const giftCardWarning = giftCardResult.warnings?.find(
    (warning) =>
      warning.code === 'PAYMENTS_GIFT_CARDS_UNAVAILABLE' ||
      warning.code.startsWith('GIFT_'),
  );

  const giftCardUserError = giftCardResult.userErrors?.[0]?.message;

  const codeError =
    giftCardWarning?.message ||
    giftCardUserError ||
    (discountWarning?.code !== 'DISCOUNT_NOT_FOUND'
      ? discountWarning?.message
      : null) ||
    (addedButNotApplicable
      ? 'This discount code is not valid for your cart'
      : 'Enter a valid discount code or gift card');

  return data(
    {
      cart: giftCardResult.cart,
      errors: giftCardResult.userErrors,
      warnings: giftCardResult.warnings,
      codeError,
      analytics: {cartId},
    },
    {status: 200, headers},
  );
}

type CartLinesAddInputs = {
  lines: Array<{
    merchandiseId: string;
    quantity?: number | null;
    selectedVariant?: unknown;
    parent?: {lineId?: string; merchandiseId?: string};
  }>;
};

export async function handleLinesAddAction({
  inputs,
  cart,
  storefront,
}: {
  inputs: CartLinesAddInputs;
  cart: CartAction;
  storefront: Storefront;
}): Promise<CartQueryDataReturn> {
  // Normalize quantity with safe defaulting
  const lines = inputs.lines.map((line) => ({
    ...line,
    quantity: line.quantity ?? 1,
  })) as Array<(typeof inputs.lines)[number] & {quantity: number}>;
  const cartId = cart.getCartId();
  const addResult = await addCartLinesWithParent(storefront, cartId, lines);

  const newCart = addResult.cart as {id: string} | undefined;
  if (!cartId && newCart?.id) {
    cart.setCartId(newCart.id);
  }

  const result: CartQueryDataReturn = {
    cart: addResult.cart as CartQueryDataReturn['cart'],
    errors: addResult.errors as CartQueryDataReturn['errors'],
    warnings: addResult.warnings as CartQueryDataReturn['warnings'],
  };

  const initialWarnings = result.warnings;
  const outOfStockLineIds = getOutOfStockLineIds(result.warnings);

  const actionableOutOfStockLineIds = outOfStockLineIds.filter((lineId) => {
    const line = result.cart?.lines?.nodes?.find((node) => node?.id === lineId);
    return !line || (line.quantity ?? 0) === 0;
  });

  if (actionableOutOfStockLineIds.length === 0 || !result.cart) {
    return result;
  }

  const lineIdsToRemove = getLineIdsForWarningTargets(
    result.cart,
    actionableOutOfStockLineIds,
  );

  if (lineIdsToRemove.length === 0) {
    return result;
  }

  const removal = await removeLinesWithConflictHandling(
    cart,
    lineIdsToRemove,
    result.cart,
  );

  return {
    ...removal.result,
    warnings: mergeWarnings(
      removal.result.warnings,
      initialWarnings?.filter(
        (warning) =>
          warning?.code !== OUT_OF_STOCK_WARNING_CODE ||
          actionableOutOfStockLineIds.includes(warning?.target ?? ''),
      ),
    ) as CartQueryDataReturn['warnings'],
  };
}

export async function removeLinesWithConflictHandling(
  cart: CartAction,
  lineIds: string[],
  fallbackCart?: CartQueryDataReturn['cart'] | null,
): Promise<{result: CartQueryDataReturn; conflict: boolean}> {
  try {
    return {result: await cart.removeLines(lineIds), conflict: false};
  } catch (error) {
    if (!isCartConflictError(error)) {
      throw error;
    }

    logger.error('[cart] cartLinesRemove conflict', error, {
      cartId: fallbackCart?.id,
    });
    const cartData = (await cart.get()) ?? fallbackCart;
    if (!cartData) {
      throw error;
    }
    return {
      conflict: true,
      result: {
        cart: cartData,
        errors: [
          {
            name: 'CartConflictError',
            message:
              'Your cart was updated in another request. Please try again.',
          },
        ],
        warnings: [],
      },
    };
  }
}
