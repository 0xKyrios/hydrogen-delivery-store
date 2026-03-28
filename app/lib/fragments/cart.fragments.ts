import {
  BUNDLE_COMPONENTS_FRAGMENT,
  MONEY_FRAGMENT,
} from '~/lib/fragments/shared.fragments';

const CART_LINE_FIELDS_FRAGMENT = `#graphql
  fragment CartLineFields on BaseCartLine {
    id
    quantity
    attributes {
      key
      value
    }
    cost {
      totalAmount {
        ...Money
      }
      amountPerQuantity {
        ...Money
      }
      compareAtAmountPerQuantity {
        ...Money
      }
      subtotalAmount {
        ...Money
      }
    }
    discountAllocations {
      discountedAmount {
        ...Money
      }
      targetType
      ... on CartCodeDiscountAllocation {
        code
      }
      ... on CartAutomaticDiscountAllocation {
        title
      }
    }
    merchandise {
      ... on ProductVariant {
        id
        sku
        availableForSale
        compareAtPrice {
          ...Money
        }
        price {
          ...Money
        }
        requiresShipping
        title
        image {
          id
          url
          altText
          width
          height
        }
        product {
          handle
          title
          id
          vendor
          tags
          metafields(
            identifiers: [
              {namespace: "custom", key: "blackout_dates"}
            ]
          ) {
            key
            value
            namespace
          }
        }
        selectedOptions {
          name
          value
        }
        ...BundleComponents
      }
    }
    ... on ComponentizableCartLine {
      lineComponents {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            image {
              url
              altText
            }
            product {
              title
              handle
            }
          }
        }
      }
    }
  }
  ${MONEY_FRAGMENT}
  ${BUNDLE_COMPONENTS_FRAGMENT}
` as const;

export const CART_QUERY_FRAGMENT = `#graphql
  fragment CartApiQuery on Cart {
    updatedAt
    id
    checkoutUrl
    totalQuantity
    buyerIdentity {
      countryCode
      customer {
        id
        email
        firstName
        lastName
        displayName
      }
      email
      phone
    }
    lines(first: $numCartLines) {
      nodes {
        ...CartLineFields
      }
    }
    cost {
      subtotalAmount {
        ...Money
      }
      totalAmount {
        ...Money
      }
    }
    deliveryGroups(first: 10) {
      nodes {
        selectedDeliveryOption {
          title
          estimatedCost {
            ...Money
          }
        }
      }
    }
    note
    attributes {
      key
      value
    }
    discountCodes {
      code
      applicable
    }
    discountAllocations {
      discountedAmount {
        ...Money
      }
      targetType
    }
    appliedGiftCards {
      id
      lastCharacters
      amountUsed {
        ...Money
      }
      balance {
        ...Money
      }
    }
  }
  ${CART_LINE_FIELDS_FRAGMENT}
` as const;

export const CART_MUTATION_FRAGMENT = `#graphql
  fragment CartApiMutation on Cart {
    updatedAt
    id
    checkoutUrl
    totalQuantity
    buyerIdentity {
      countryCode
      customer {
        id
        email
        firstName
        lastName
        displayName
      }
      email
      phone
    }
    lines(first: 100) {
      nodes {
        ...CartLineFields
      }
    }
    cost {
      subtotalAmount {
        ...Money
      }
      totalAmount {
        ...Money
      }
    }
    deliveryGroups(first: 10) {
      nodes {
        selectedDeliveryOption {
          title
          estimatedCost {
            ...Money
          }
        }
      }
    }
    note
    attributes {
      key
      value
    }
    discountCodes {
      code
      applicable
    }
    discountAllocations {
      discountedAmount {
        ...Money
      }
      targetType
    }
    appliedGiftCards {
      id
      lastCharacters
      amountUsed {
        ...Money
      }
      balance {
        ...Money
      }
    }
  }
  ${CART_LINE_FIELDS_FRAGMENT}
` as const;
