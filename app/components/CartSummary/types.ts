import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import type {OptimisticCart} from '@shopify/hydrogen';
import {type FetcherWithComponents} from 'react-router';
import type {CartValidationError} from '~/lib/types/order';
import type {CartWarningInput} from '~/lib/utils/cartWarnings';

export type CartActionData = {
  cart?: CartApiQueryFragment | null;
  errors?: Array<{message: string; name?: string; code?: string}> | null;
  discountError?: string | null;
  giftCardError?: string | null;
  codeError?: string | null;
};

export type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
  validationError?: CartValidationError | null;
  checkoutFetcher: CheckoutFetcher;
};

export type CheckoutActionData = {
  warnings?: CartWarningInput[] | null;
};

export type CheckoutFetcher = FetcherWithComponents<CheckoutActionData>;
