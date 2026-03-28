import {
  ADDON_VARIANT_FRAGMENT,
  BUNDLE_COMPONENTS_FRAGMENT,
} from '~/lib/fragments/shared.fragments';

export const PRODUCT_METAFIELDS_FRAGMENT = `#graphql
  fragment ProductMetafields on Product {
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
` as const;

export const MENU_PRODUCT_FRAGMENT = `#graphql
  fragment MenuProduct on Product {
    id
    handle
    title
    description
    shortDescription: metafield(namespace: "custom", key: "short_description") {
      value
    }
    productType
    tags
    vendor
    encodedVariantExistence
    encodedVariantAvailability
    featuredImage {
      id
      url
      altText
      width
      height
    }
    images(first: 5) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          id
          title
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          product {
            id
            title
            handle
            vendor
          }
          selectedOptions {
            name
            value
          }
          ...BundleComponents
        }
      }
    }
    selectedOrFirstAvailableVariant {
      id
      title
      availableForSale
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      product {
        id
        title
        handle
        vendor
      }
      selectedOptions {
        name
        value
      }
      ...BundleComponents
    }
    adjacentVariants {
      id
      title
      availableForSale
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      product {
        id
        title
        handle
        vendor
      }
      selectedOptions {
        name
        value
      }
      ...BundleComponents
    }
    addonProducts: metafield(namespace: "custom", key: "add_on_products") {
      references(first: 10) {
        nodes {
          ... on ProductVariant {
            ...AddonVariant
          }
        }
      }
    }
    complimentaryAddons: metafield(namespace: "custom", key: "complimentary_add_on") {
      references(first: 10) {
        nodes {
          ... on ProductVariant {
            ...AddonVariant
          }
        }
      }
    }
  }
  ${ADDON_VARIANT_FRAGMENT}
  ${BUNDLE_COMPONENTS_FRAGMENT}
` as const;

export const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      id
      title
      handle
      vendor
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
    # Bundle detection (Shopify Bundles app)
    requiresComponents
    components(first: 100) {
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

export const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    productType
    tags
    featuredImage {
      __typename
      id
      url
      altText
      width
      height
    }
    images(first: 10) {
      nodes {
        __typename
        id
        url
        altText
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
    metafields(
      identifiers: [
        {namespace: "custom", key: "custom_type"}
        {namespace: "custom", key: "availability_days"}
        {namespace: "custom", key: "blackout_dates"}
        {namespace: "custom", key: "requires_time_slot"}
      ]
    ) {
      namespace
      key
      value
    }
    addonProducts: metafield(namespace: "custom", key: "add_on_products") {
      references(first: 10) {
        nodes {
          ... on ProductVariant {
            ...AddonVariant
          }
        }
      }
    }
    complimentaryAddons: metafield(namespace: "custom", key: "complimentary_add_on") {
      references(first: 10) {
        nodes {
          ... on ProductVariant {
            ...AddonVariant
          }
        }
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
  ${ADDON_VARIANT_FRAGMENT}
` as const;

export const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;
