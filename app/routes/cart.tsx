import {useLoaderData, data, type HeadersFunction} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import {CartMain} from '~/components/CartMain';
import {parseOrderCookie} from '~/lib/utils/orderCookie.server';
import {validateCart} from '~/lib/utils/cartValidation.server';
import {getAvailabilityOverrides} from '~/lib/services/availabilityOverrides.server';
import {createPageMeta} from '~/lib/utils/meta';
import {mergeWarnings} from '~/lib/services/cartLineHelpers.server';
import {getCartCleanupTargets} from '~/lib/cart/cartCleanup.server';
import type {CartWarningInput} from '~/lib/utils/cartWarnings';
import {fetchDeliveryVariants} from '~/lib/utils/deliveryVariants';
import {
  handleAddGiftCard,
  handleApplyDiscountOrGiftcard,
  handleLinesAddAction,
  handleRemoveFreshItems,
  handleRemoveGiftCard,
  handleUpdateAttributesAndCheckout,
  removeLinesWithConflictHandling,
} from '~/lib/actions/cartActions.server';

export const meta: Route.MetaFunction = () => [
  ...createPageMeta(
    'Your Order',
    'Review your items, delivery details, and discounts before checkout.',
  ),
  {name: 'robots', content: 'noindex, nofollow'},
];

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart, storefront} = context;
  const availabilityOverrides = await getAvailabilityOverrides(storefront);

  const formData = await request.formData();

  const customAction = formData.get('action');

  if (customAction === 'update_attributes_and_checkout') {
    const orderCookieResult = await parseOrderCookie(request);
    return handleUpdateAttributesAndCheckout({
      formData,
      cart,
      storefront,
      availabilityOverrides,
      orderSelection: orderCookieResult.selection,
    });
  }

  if (customAction === 'remove_fresh_items') {
    return handleRemoveFreshItems({formData, cart});
  }

  // Custom action for adding gift cards
  if (customAction === 'add_gift_card') {
    return handleAddGiftCard({formData, cart});
  }

  // Custom action for removing gift cards by ID
  if (customAction === 'remove_gift_card') {
    return handleRemoveGiftCard({formData, cart});
  }

  // Custom action for applying discount code or gift card (tries discount first, then gift card)
  if (customAction === 'apply_discount_or_giftcard') {
    return handleApplyDiscountOrGiftcard({formData, cart});
  }

  const {action, inputs} = CartForm.getFormInput(formData);

  if (!action) {
    throw new Error('No action provided');
  }

  let status = 200;
  let result: CartQueryDataReturn;
  let actionWarnings: CartWarningInput[] | undefined;
  let discountError: string | null = null;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd: {
      const lines = inputs.lines as Array<
        (typeof inputs.lines)[number] & {
          parent?: {lineId?: string; merchandiseId?: string};
        }
      >;

      result = await handleLinesAddAction({
        inputs: {
          ...inputs,
          lines: lines.map((line) => ({
            ...line,
            parent: line.parent
              ? {
                  lineId: line.parent.lineId ?? undefined,
                  merchandiseId: line.parent.merchandiseId ?? undefined,
                }
              : undefined,
          })),
        },
        cart,
        storefront,
      });
      actionWarnings = result.warnings;
      break;
    }
    case CartForm.ACTIONS.LinesUpdate: {
      const lines = inputs.lines as Array<
        (typeof inputs.lines)[number] & {selectedVariant?: unknown}
      >;
      result = await cart.updateLines(
        lines.map(({selectedVariant: _sv, ...line}) => line),
      );
      actionWarnings = result.warnings;
      break;
    }
    case CartForm.ACTIONS.LinesRemove:
      ({result} = await removeLinesWithConflictHandling(cart, inputs.lineIds));
      actionWarnings = result.warnings;
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];
      discountCodes.push(...inputs.discountCodes);

      result = await cart.updateDiscountCodes(discountCodes);
      actionWarnings = result.warnings;

      // Extract discount error message from userErrors or warnings
      const rawErrors = result.errors as
        | Array<{field?: string[] | null; message?: string}>
        | undefined;

      const discountUserError = rawErrors?.find((error) =>
        error.field?.some(
          (field) => field === 'discountCodes' || field === 'discountCode',
        ),
      );

      const discountWarning = result.warnings?.find((warning) =>
        warning.code.startsWith('DISCOUNT_'),
      );

      discountError =
        discountUserError?.message ?? discountWarning?.message ?? null;
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      actionWarnings = result.warnings;
      break;
    }
    default:
      throw new Error(`${action} cart action is not defined`);
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  let {cart: cartResult, errors} = result;
  actionWarnings ??= result.warnings;

  const orderCookieResult = await parseOrderCookie(request);
  const orderSelection = orderCookieResult.selection;
  const deliveryVariantMap = await fetchDeliveryVariants(storefront);

  const cleanupTargets = getCartCleanupTargets(
    cartResult ?? null,
    deliveryVariantMap,
    orderSelection,
  );
  if (cleanupTargets.lineIds.length > 0 && cartResult) {
    const removal = await removeLinesWithConflictHandling(
      cart,
      cleanupTargets.lineIds,
      cartResult,
    );
    cartResult = removal.result.cart;
    errors = removal.result.errors;
    actionWarnings = mergeWarnings(
      mergeWarnings(removal.result.warnings, actionWarnings),
      cleanupTargets.warnings,
    );
  }

  const redirectTo = formData.get('redirectTo') ?? null;
  if (typeof redirectTo === 'string') {
    status = 303;
    headers.set('Location', redirectTo);
  }

  return data(
    {
      cart: cartResult,
      errors,
      warnings: actionWarnings,
      discountError,
      analytics: {
        cartId,
      },
    },
    {status, headers},
  );
}

export async function loader({context, request}: Route.LoaderArgs) {
  const {cart, storefront} = context;
  let cartData = await cart.get();
  const orderCookieResult = await parseOrderCookie(request);
  const orderSelection = orderCookieResult.selection;
  const deliveryVariantMap = await fetchDeliveryVariants(storefront);

  const cleanupTargets = getCartCleanupTargets(
    cartData ?? null,
    deliveryVariantMap,
    orderSelection,
  );
  if (cleanupTargets.lineIds.length > 0 && cartData) {
    const removal = await removeLinesWithConflictHandling(
      cart,
      cleanupTargets.lineIds,
      cartData,
    );
    cartData = removal.result.cart;
  }
  const availabilityOverrides = await getAvailabilityOverrides(storefront);
  const validationError = validateCart(
    cartData,
    orderSelection,
    availabilityOverrides,
    deliveryVariantMap,
  );

  return {
    cart: cartData,
    orderSelection,
    validationError,
    cleanupWarnings: cleanupTargets.warnings,
    deliveryVariantMap,
  };
}

/**
 * Cart page route - displays cart with traditional page structure
 * Uses CartMain with layout="page" for consistent cart rendering
 * Includes page heading, description, and proper semantic HTML
 */
export default function Cart() {
  const {cart, validationError, cleanupWarnings} =
    useLoaderData<typeof loader>();

  return (
    <main id="main-content" className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
        {/* Page Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Your Order
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
            Review your items and proceed to checkout
          </p>
        </div>

        {/* Cart Content */}
        <CartMain
          layout="page"
          cart={cart}
          cartValidation={validationError}
          cleanupWarnings={cleanupWarnings}
        />
      </div>
    </main>
  );
}
