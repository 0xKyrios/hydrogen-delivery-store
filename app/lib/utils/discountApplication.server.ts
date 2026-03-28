export type DiscountApplicationResult = {
  cartId?: string;
  notApplicableCodes: string[];
  success: boolean;
};

interface CartResult {
  cart: {
    id: string;
    discountCodes?: Array<{code: string; applicable: boolean}>;
  } | null;
}

interface DiscountCart {
  getCartId: () => string | undefined;
  create: (args: {discountCodes: string[]}) => Promise<CartResult>;
  updateDiscountCodes: (codes: string[]) => Promise<CartResult>;
  updateAttributes: (
    attributes: Array<{key: string; value: string}>,
    options: {cartId: string},
  ) => Promise<unknown>;
}

/**
 * Applies discount codes to the cart.
 * If a cart exists, updates it. If not, creates a new one with the discounts.
 * Handles tracking references if provided.
 */
export async function applyDiscountCodes(
  cart: DiscountCart,
  discountCodes: string[],
  ref?: string | null,
): Promise<DiscountApplicationResult> {
  const existingCartId = cart.getCartId();
  let result: CartResult;

  if (existingCartId) {
    result = await cart.updateDiscountCodes(discountCodes);
  } else {
    result = await cart.create({
      discountCodes,
    });
  }

  const cartId = result.cart?.id;
  const applicableCodes = new Set<string>();

  // Check which codes were actually applied
  if (result.cart?.discountCodes) {
    for (const dc of result.cart.discountCodes) {
      if (dc.applicable) {
        applicableCodes.add(dc.code.toLowerCase());
      }
    }
  }

  const notApplicableCodes = discountCodes.filter(
    (code) => !applicableCodes.has(code.toLowerCase()),
  );

  // Handle ref tracking if cart exists/was created
  if (ref && cartId) {
    await cart.updateAttributes(
      [
        {key: 'ref', value: ref},
        {key: 'discount_source', value: 'url_param'},
      ],
      {cartId},
    );
  }

  return {
    cartId,
    success: notApplicableCodes.length === 0,
    notApplicableCodes,
  };
}

/**
 * Safely constructs a redirect URL by appending search params.
 * Prevents external URL redirects by rejecting paths containing '//'.
 */
export function buildRedirectUrl(
  basePath: string,
  searchParams: URLSearchParams,
): string {
  // Prevent external URL redirects (security measure)
  if (basePath.includes('//')) {
    basePath = '/';
  }

  const params = searchParams.toString();
  if (!params) return basePath;

  const separator = basePath.includes('?') ? '&' : '?';
  return `${basePath}${separator}${params}`;
}
