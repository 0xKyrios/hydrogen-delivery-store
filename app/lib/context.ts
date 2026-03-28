import {createHydrogenContext, cartGetIdDefault} from '@shopify/hydrogen';
import {AppSession} from '~/lib/session';
import {CART_QUERY_FRAGMENT, CART_MUTATION_FRAGMENT} from '~/lib/fragments';
import type {CartApiMutationFragment} from 'storefrontapi.generated';
import {SITE} from '~/lib/config/site';

// Define the additional context object
const additionalContext = {
  // Additional context for custom properties, CMS clients, 3P SDKs, etc.
  // These will be available as both context.propertyName and context.get(propertyContext)
  // Example of complex objects that could be added:
  // cms: await createCMSClient(env),
  // reviews: await createReviewsClient(env),
} as const;

// Automatically augment HydrogenAdditionalContext with the additional context type
type AdditionalContextType = typeof additionalContext;

// Type for gift card mutation results
type GiftCardMutationResult = {
  cart: CartApiMutationFragment | null;
  userErrors: Array<{
    field?: string[] | null;
    message: string;
    code?: string | null;
  }>;
  warnings: Array<{code: string; message: string; target?: string | null}>;
};

declare global {
  interface HydrogenAdditionalContext extends AdditionalContextType {}

  // Augment cart with custom gift card methods
  interface HydrogenCustomCartMethods {
    addGiftCardCodes: (codes: string[]) => Promise<GiftCardMutationResult>;
    removeGiftCardCodes: (
      appliedGiftCardIds: string[],
    ) => Promise<GiftCardMutationResult>;
  }
}

// GraphQL mutation for updating gift card codes (replaces all codes on cart)
const UPDATE_GIFT_CARD_CODES_MUTATION = `#graphql
  mutation cartGiftCardCodesUpdate($cartId: ID!, $giftCardCodes: [String!]!) {
    cartGiftCardCodesUpdate(cartId: $cartId, giftCardCodes: $giftCardCodes) {
      cart {
        ...CartApiMutation
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        message
        target
      }
    }
  }
  ${CART_MUTATION_FRAGMENT}
` as const;

// GraphQL mutation for removing gift cards by ID
const REMOVE_GIFT_CARD_CODES_MUTATION = `#graphql
  mutation cartGiftCardCodesRemove($cartId: ID!, $appliedGiftCardIds: [ID!]!) {
    cartGiftCardCodesRemove(cartId: $cartId, appliedGiftCardIds: $appliedGiftCardIds) {
      cart {
        ...CartApiMutation
      }
      userErrors {
        field
        message
        code
      }
      warnings {
        code
        message
        target
      }
    }
  }
  ${CART_MUTATION_FRAGMENT}
` as const;

/**
 * Creates Hydrogen context for React Router 7.9.x
 * Returns HydrogenRouterContextProvider with hybrid access patterns
 * */
export async function createHydrogenRouterContext(
  request: Request,
  env: Env,
  executionContext: ExecutionContext,
) {
  /**
   * Open a cache instance in the worker and a custom session instance.
   */
  if (!env?.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is not set');
  }

  const waitUntil = executionContext.waitUntil.bind(executionContext);
  const [cache, session] = await Promise.all([
    caches.open('hydrogen'),
    AppSession.init(request, [env.SESSION_SECRET]),
  ]);

  const hydrogenContext = createHydrogenContext(
    {
      env,
      request,
      cache,
      waitUntil,
      session,
      // Or detect from URL path based on locale subpath, cookies, or any other strategy
      i18n: {
        language: SITE.i18n.language as 'EN',
        country: SITE.i18n.country as 'US',
      },
      cart: {
        queryFragment: CART_QUERY_FRAGMENT,
        mutateFragment: CART_MUTATION_FRAGMENT,
        customMethods: {
          addGiftCardCodes: async (
            codes: string[],
          ): Promise<GiftCardMutationResult> => {
            const cartId = cartGetIdDefault(request.headers)();
            if (!cartId) {
              return {
                cart: null,
                userErrors: [{message: 'No cart found', field: null}],
                warnings: [],
              };
            }

            const result = await hydrogenContext.storefront.mutate(
              UPDATE_GIFT_CARD_CODES_MUTATION,
              {
                variables: {cartId, giftCardCodes: codes},
              },
            );
            const {cartGiftCardCodesUpdate} = result;

            return {
              cart: cartGiftCardCodesUpdate?.cart ?? null,
              userErrors: cartGiftCardCodesUpdate?.userErrors ?? [],
              warnings: cartGiftCardCodesUpdate?.warnings ?? [],
            };
          },
          removeGiftCardCodes: async (
            appliedGiftCardIds: string[],
          ): Promise<GiftCardMutationResult> => {
            const cartId = cartGetIdDefault(request.headers)();
            if (!cartId) {
              return {
                cart: null,
                userErrors: [{message: 'No cart found', field: null}],
                warnings: [],
              };
            }

            const {cartGiftCardCodesRemove} =
              await hydrogenContext.storefront.mutate(
                REMOVE_GIFT_CARD_CODES_MUTATION,
                {
                  variables: {cartId, appliedGiftCardIds},
                },
              );

            return {
              cart: cartGiftCardCodesRemove?.cart ?? null,
              userErrors: cartGiftCardCodesRemove?.userErrors ?? [],
              warnings: cartGiftCardCodesRemove?.warnings ?? [],
            };
          },
        },
      },
      storefront: {
        apiVersion: '2026-01',
      },
    },
    additionalContext,
  );

  return hydrogenContext;
}
