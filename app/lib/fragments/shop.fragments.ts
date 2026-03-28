const MENU_FRAGMENT = `#graphql
  fragment MenuItem on MenuItem {
    id
    resourceId
    tags
    title
    type
    url
  }
  fragment ChildMenuItem on MenuItem {
    ...MenuItem
  }
  fragment ParentMenuItem on MenuItem {
    ...MenuItem
    items {
      ...ChildMenuItem
    }
  }
  fragment Menu on Menu {
    id
    items {
      ...ParentMenuItem
    }
  }
` as const;

/**
 * Fragment for navigation-featured article items.
 * Used to populate the Happenings dropdown dynamically.
 */
export const NAV_FEATURED_ARTICLE_FRAGMENT = `#graphql
  fragment NavFeaturedArticle on Article {
    handle
    title
    publishedAt
    tags
  }
` as const;

/**
 * Query to fetch featured happenings articles for navigation.
 * Filters by the 'nav-featured' tag and orders by publishedAt descending.
 */
export const NAV_FEATURED_HAPPENINGS_QUERY = `#graphql
  query NavFeaturedHappenings(
    $blogHandle: String!
    $first: Int
    $language: LanguageCode
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          ...NavFeaturedArticle
        }
      }
    }
  }
  ${NAV_FEATURED_ARTICLE_FRAGMENT}
` as const;

export const HEADER_QUERY = `#graphql
  fragment Shop on Shop {
    id
    name
    description
    primaryDomain {
      url
    }
    brand {
      logo {
        image {
          url
        }
      }
    }
    deliveryTiers: metafield(namespace: "custom", key: "delivery_tiers") {
      value
    }
    homepageCollection: metafield(namespace: "custom", key: "homepage_collection") {
      reference {
        ... on Collection {
          handle
        }
      }
    }
  }
  query Header(
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    shop {
      ...Shop
    }
  }
` as const;

export const FOOTER_QUERY = `#graphql
  fragment ShopFooter on Shop {
    name
  }
  query Footer(
    $country: CountryCode
    $footerMenuHandle: String!
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    shop {
      ...ShopFooter
    }
    menu(handle: $footerMenuHandle) {
      ...Menu
    }
  }
  ${MENU_FRAGMENT}
` as const;
