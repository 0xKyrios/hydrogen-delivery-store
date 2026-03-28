import {redirect} from 'react-router';
import type {Route} from './+types/cart.$lines';

/**
 * Automatically creates a new cart based on the URL.
 * Expected URL structure:
 * ```js
 * /cart/<variant_id>:<quantity>
 * ```
 *
 * More than one `<variant_id>:<quantity>` separated by a comma, can be supplied in the URL, for
 * carts with more than one product variant.
 *
 * @example
 * Example path creating a cart with two product variants, different quantities, and discount codes:
 * ```js
 * /cart/41007289663544:1,41007289696312:2?discount=HYDROBOARD,FREESHIP
 * ```
 *
 * @example
 * Note: This route always redirects to /cart to ensure
 * order attributes are applied before checkout.
 */
export async function loader({request, context, params}: Route.LoaderArgs) {
  const {cart} = context;
  const {lines} = params;
  if (!lines) return redirect('/cart');

  const linesMap = lines
    .split(',')
    .reduce<Array<{merchandiseId: string; quantity: number}>>((acc, line) => {
      const [variantId, qty] = line.split(':');
      const quantity = parseInt(qty, 10);
      if (variantId && !isNaN(quantity)) {
        acc.push({
          merchandiseId: `gid://shopify/ProductVariant/${variantId}`,
          quantity,
        });
      }
      return acc;
    }, []);

  if (linesMap.length === 0) {
    throw new Response('Invalid cart link.', {status: 400});
  }

  const {searchParams} = new URL(request.url);
  const discount = searchParams.get('discount');
  // Support multiple comma-separated discount codes per Shopify spec
  const discountCodes = discount
    ? discount
        .split(',')
        .map((code) => code.trim())
        .filter(Boolean)
    : [];

  const result = await cart.create({
    lines: linesMap,
    discountCodes,
  });

  if (result.errors?.length || !result.cart) {
    throw new Response(
      'Some products may no longer be available. Please try again or browse our menu.',
      {status: 410},
    );
  }

  const headers = cart.setCartId(result.cart.id);
  return redirect('/cart', {headers});
}

export default function Component() {
  return null;
}
