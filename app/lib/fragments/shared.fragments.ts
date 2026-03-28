export const MONEY_FRAGMENT = `#graphql
  fragment Money on MoneyV2 {
    currencyCode
    amount
  }
` as const;

export const BUNDLE_COMPONENTS_FRAGMENT = `#graphql
  fragment BundleComponents on ProductVariant {
    requiresComponents
    components(first: 10) {
      nodes {
        productVariant {
          id
          title
          image {
            url
            altText
          }
          product {
            handle
            title
          }
        }
        quantity
      }
    }
  }
` as const;

export const ADDON_VARIANT_FRAGMENT = `#graphql
  fragment AddonVariant on ProductVariant {
    id
    title
    availableForSale
    price {
      amount
      currencyCode
    }
    product {
      id
      title
      handle
      tags
    }
  }
` as const;
