/**
 * Server-side cart lines add with parent field support.
 *
 * This function directly calls the Storefront API cartLinesAdd mutation
 * with the `parent` field included for nested cart line relationships.
 * This is necessary because Hydrogen's default cart.addLines doesn't
 * pass through the `parent` field.
 */
import type {Storefront} from '@shopify/hydrogen';
import type {CartLineInput} from '@shopify/hydrogen/storefront-api-types';
import {CART_MUTATION_FRAGMENT} from '~/lib/fragments';

/**
 * Extended CartLineInput that includes the parent field for nested cart lines.
 */
export interface CartLineInputWithParent extends CartLineInput {
  parent?: {
    lineId?: string;
    merchandiseId?: string;
  };
  // Allow any additional properties from the form
  selectedVariant?: unknown;
}

/**
 * Result from adding cart lines.
 */
export interface AddCartLinesResult {
  cart: unknown;
  errors: Array<{field?: string[]; message: string}>;
  warnings: Array<{code: string; message: string; target?: string}>;
}

/**
 * Add lines to the cart with parent relationship support.
 *
 * This function bypasses Hydrogen's cart.addLines and directly calls
 * the Storefront API to ensure the `parent` field is included in the
 * mutation for nested cart lines.
 */
export async function addCartLinesWithParent(
  storefront: Storefront,
  cartId: string | undefined,
  lines: CartLineInputWithParent[],
): Promise<AddCartLinesResult> {
  // Strip selectedVariant from lines before sending to API
  const apiLines = lines.map(({selectedVariant: _sv, parent, ...rest}) => ({
    ...rest,
    // Include parent for nested cart lines
    parent: parent ?? undefined,
  }));

  if (!cartId) {
    // Cart doesn't exist yet, create one with the lines
    return createCartWithLines(storefront, apiLines);
  }

  const response = await storefront.mutate<{
    cartLinesAdd: {
      cart: unknown;
      userErrors: Array<{field?: string[]; message: string}>;
      warnings: Array<{code: string; message: string; target?: string}>;
    };
  }>(CART_LINES_ADD_MUTATION, {
    variables: {
      cartId,
      lines: apiLines,
    },
  });

  return {
    cart: response.cartLinesAdd?.cart,
    errors: response.cartLinesAdd?.userErrors ?? [],
    warnings: response.cartLinesAdd?.warnings ?? [],
  };
}

/**
 * Create a new cart with the given lines.
 */
async function createCartWithLines(
  storefront: Storefront,
  lines: Array<Omit<CartLineInputWithParent, 'selectedVariant'>>,
): Promise<AddCartLinesResult> {
  const response = await storefront.mutate<{
    cartCreate: {
      cart: unknown;
      userErrors: Array<{field?: string[]; message: string}>;
      warnings: Array<{code: string; message: string; target?: string}>;
    };
  }>(CART_CREATE_MUTATION, {
    variables: {
      input: {lines},
    },
  });

  return {
    cart: response.cartCreate?.cart,
    errors: response.cartCreate?.userErrors ?? [],
    warnings: response.cartCreate?.warnings ?? [],
  };
}

/**
 * GraphQL mutation for adding lines to an existing cart.
 */
const CART_LINES_ADD_MUTATION = `#graphql
  mutation CartLinesAdd(
    $cartId: ID!
    $lines: [CartLineInput!]!
    $country: CountryCode = ZZ
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartApiMutation
      }
      userErrors {
        field
        message
      }
      warnings {
        code
        message
        target
      }
    }
  }
  ${CART_MUTATION_FRAGMENT}
`;

/**
 * GraphQL mutation for creating a new cart with lines.
 */
const CART_CREATE_MUTATION = `#graphql
  mutation CartCreate(
    $input: CartInput!
    $country: CountryCode = ZZ
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    cartCreate(input: $input) {
      cart {
        ...CartApiMutation
      }
      userErrors {
        field
        message
      }
      warnings {
        code
        message
        target
      }
    }
  }
  ${CART_MUTATION_FRAGMENT}
`;
