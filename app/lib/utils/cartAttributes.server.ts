import type {Storefront} from '@shopify/hydrogen';
import type {OrderSelection, FulfillmentMethod} from '~/lib/types/order';
import {getTimeSlotLabel} from '~/lib/constants/order';
import {logger} from './logger.server';

const CART_ATTRIBUTES_UPDATE = `#graphql
  mutation CartAttributesUpdate($cartId: ID!, $attributes: [AttributeInput!]!) {
    cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
      cart {
        id
        attributes {
          key
          value
        }
      }
      userErrors {
        field
        message
      }
    }
  }
` as const;

const CART_BUYER_IDENTITY_PREFERENCES_UPDATE = `#graphql
  mutation CartBuyerIdentityUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
      cart {
        id
        buyerIdentity {
          preferences {
            delivery {
              deliveryMethod
            }
          }
        }
      }
      userErrors {
        field
        message
      }
    }
  }
` as const;

export async function updateCartAttributes(
  storefront: Storefront,
  cartId: string,
  selection: OrderSelection,
) {
  // Guard against empty delivery date when fulfillment method is selected
  if (selection.method && !selection.date) {
    logger.warn('Cart attribute update skipped: missing delivery date', {
      cartId,
      fulfillmentMethod: selection.method,
      hasDeliverySlot: !!selection.slot,
    });
    throw new Error(
      'Delivery date is required when fulfillment method is selected',
    );
  }

  // Log attribute updates for debugging
  logger.info('Updating cart attributes', {
    cartId,
    method: selection.method,
    date: selection.date,
    slot: selection.slot,
  });

  const attributes = [
    {key: 'order_fulfillment_method', value: selection.method || ''},
    {key: 'order_delivery_date', value: selection.date || ''},
    {
      key: 'order_delivery_slot',
      value: getTimeSlotLabel(selection.slot || ''),
    },
  ].filter((attr) => attr.value !== ''); // Remove empty attributes

  const {cartAttributesUpdate} = await storefront.mutate(
    CART_ATTRIBUTES_UPDATE,
    {
      variables: {
        cartId,
        attributes,
      },
    },
  );

  if (cartAttributesUpdate?.userErrors?.length) {
    throw new Error(cartAttributesUpdate.userErrors[0].message);
  }

  return cartAttributesUpdate?.cart;
}

export async function updateCartDeliveryPreference(
  storefront: Storefront,
  cartId: string,
  method: FulfillmentMethod,
) {
  const {cartBuyerIdentityUpdate} = await storefront.mutate(
    CART_BUYER_IDENTITY_PREFERENCES_UPDATE,
    {
      variables: {
        cartId,
        buyerIdentity: {
          preferences: {
            delivery: {
              deliveryMethod: [method === 'pickup' ? 'PICK_UP' : 'SHIPPING'],
            },
          },
        },
      },
    },
  );

  if (cartBuyerIdentityUpdate?.userErrors?.length) {
    throw new Error(cartBuyerIdentityUpdate.userErrors[0].message);
  }

  return cartBuyerIdentityUpdate?.cart;
}
