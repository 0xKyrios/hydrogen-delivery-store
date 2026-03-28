import {redirect} from 'react-router';
import type {Route} from './+types/discount.$code';
import {
  applyDiscountCodes,
  buildRedirectUrl,
} from '~/lib/utils/discountApplication.server';

/**
 * Applies discount code(s) from the URL and redirects to the specified path.
 *
 * Supports:
 * - Single discount code: `/discount/FREESHIPPING`
 * - Multiple comma-separated codes: `/discount/SAVE10,FREESHIP`
 * - Optional `redirect` or `return_to` parameter (defaults to `/`)
 * - Optional `ref` parameter for conversion tracking (stored in cart attributes)
 *
 * If a cart exists it's updated with the discount codes, otherwise a new cart
 * is created with the discounts already applied.
 *
 * @example Single discount code
 * ```
 * /discount/FREESHIPPING
 * ```
 *
 * @example With redirect
 * ```
 * /discount/FREESHIPPING?redirect=/products
 * ```
 *
 * @example Multiple codes with tracking
 * ```
 * /discount/SAVE10,FREESHIP?redirect=/cart&ref=instagram_bio
 * ```
 *
 * @example URL param auto-redirect (via root.tsx)
 * ```
 * /products/charcuterie-board?discount=SAVE10&ref=email_campaign
 * → redirects to: /discount/SAVE10?redirect=/products/charcuterie-board&ref=email_campaign
 * → then redirects to: /products/charcuterie-board (with discount applied)
 * ```
 */

export async function loader({request, context, params}: Route.LoaderArgs) {
  const {cart} = context;
  const {code} = params;

  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  // Extract and validate redirect path
  const redirectPath =
    searchParams.get('redirect') || searchParams.get('return_to') || '/';
  const ref = searchParams.get('ref');

  // Remove internal-only params from the redirect
  searchParams.delete('redirect');
  searchParams.delete('return_to');
  searchParams.delete('ref');

  if (!code) {
    return redirect(buildRedirectUrl(redirectPath, searchParams));
  }

  // Parse comma-separated discount codes
  const discountCodes = code
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const {cartId, notApplicableCodes} = await applyDiscountCodes(
    cart,
    discountCodes,
    ref,
  );

  if (notApplicableCodes.length > 0) {
    searchParams.set('discountError', notApplicableCodes.join(', '));
  } else {
    searchParams.set('discountSuccess', 'true');
  }

  const redirectUrl = buildRedirectUrl(redirectPath, searchParams);

  if (!cartId) {
    return redirect(redirectUrl);
  }

  // Using set-cookie on a 302 redirect for better reliability on localhost
  return redirect(redirectUrl, {
    status: 302,
    headers: cart.setCartId(cartId),
  });
}

export default function Component() {
  return null;
}
