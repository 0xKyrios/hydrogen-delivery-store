import type {
  OptimisticCartLine,
  OptimisticCartLineInput,
} from '@shopify/hydrogen';
import type {CartLineUpdateInput} from '@shopify/hydrogen/storefront-api-types';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLineComponentData} from '~/lib/cart-groups';
import type {CartWarningInput} from '~/lib/utils/cartWarnings';

export interface CartActionData {
  cart?: CartApiQueryFragment | null;
  errors?: Array<{message: string}> | null;
  warnings?: CartWarningInput[] | null;
}

export type CartLineBase = OptimisticCartLine<CartApiQueryFragment>;

/**
 * Public cart line type used by cart rendering components.
 * Hydrogen's cart return shape can include `lineComponents` on native bundle lines,
 * but that field is not modeled on the base optimistic cart line type.
 */
export type AnyCartLine = CartLineBase & {
  lineComponents?: CartLineComponentData[];
};

export type CartLine = CartLineBase;

export type OptimisticCartLineUpdateInput = CartLineUpdateInput &
  Pick<OptimisticCartLineInput, 'selectedVariant' | 'merchandiseId'>;

export type CartLineOption = CartLine['merchandise']['selectedOptions'][number];
export type CartLineImage = CartLine['merchandise']['image'];
export type CartLineProduct = CartLine['merchandise']['product'];

export interface BlurCommitRef {
  current: boolean;
}

export type TrackingSource = 'button' | 'inline';

export interface QuantityDeltaRef {
  current: number;
}

export const CART_QUANTITY_MAX = 99;
export const QUANTITY_ACTION_ATTRIBUTE = 'data-cart-quantity-action';
export const INLINE_UPDATE_SOURCE_INPUT = 'inline-update-source';
export const INLINE_REMOVE_SOURCE_INPUT = 'inline-remove-source';
