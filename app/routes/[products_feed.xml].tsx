import {flattenConnection} from '@shopify/hydrogen';
import type {Product} from '@shopify/hydrogen/storefront-api-types';
import type {Route} from './+types/[products_feed.xml]';
import {CANONICAL_DOMAIN, SITE_TITLE} from '~/lib/constants';

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const escapeCdata = (value: string) => value.replace(/]]>/g, ']]]]><![CDATA[>');

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;

  let products;
  try {
    const data = await storefront.query(PRODUCTS_FEED_QUERY, {
      variables: {
        first: 250,
        country: storefront.i18n.country,
        language: storefront.i18n.language,
      },
    });
    products = data.products;
  } catch (error) {
    console.error('Failed to fetch products feed:', error);
    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${SITE_TITLE} Products</title>
    <link>${CANONICAL_DOMAIN}</link>
    <description>${SITE_TITLE} Product Feed - Temporarily Unavailable</description>
  </channel>
</rss>`;

    return new Response(rss, {
      status: 503,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=60',
      },
    });
  }

  const productNodes = flattenConnection(products) as unknown as Product[];

  const items = productNodes
    .map((product) => {
      const variant = product.variants.nodes[0];
      if (!variant) return null;

      const link = `${CANONICAL_DOMAIN}/products/${product.handle}`;
      const imageLink = variant.image?.url || product.featuredImage?.url;
      const price = `${variant.price.amount} ${variant.price.currencyCode}`;
      const availability = variant.availableForSale
        ? 'in_stock'
        : 'out_of_stock';
      const description = product.description || product.title;

      const escapedId = escapeXml(variant.sku || product.id);
      const escapedTitle = escapeCdata(product.title);
      const escapedDescription = escapeCdata(description);
      const escapedLink = escapeXml(link);
      const escapedImageLink = imageLink ? escapeXml(imageLink) : null;
      const escapedBrand = escapeXml(product.vendor || SITE_TITLE);
      const escapedPrice = escapeXml(price);

      return `
    <item>
      <g:id>${escapedId}</g:id>
      <g:title><![CDATA[${escapedTitle}]]></g:title>
      <g:description><![CDATA[${escapedDescription}]]></g:description>
      <g:link>${escapedLink}</g:link>
      ${
        escapedImageLink
          ? `<g:image_link>${escapedImageLink}</g:image_link>`
          : ''
      }
      <g:brand>${escapedBrand}</g:brand>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${escapedPrice}</g:price>
    </item>`;
    })
    .filter(Boolean)
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${SITE_TITLE} Products</title>
    <link>${CANONICAL_DOMAIN}</link>
    <description>${SITE_TITLE} Product Feed for Google Merchant Center</description>
    ${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}

const PRODUCTS_FEED_QUERY = `#graphql
  query ProductsFeed(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
  ) @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: BEST_SELLING) {
      nodes {
        id
        title
        handle
        description
        vendor
        featuredImage {
          url
        }
        variants(first: 1) {
          nodes {
            id
            sku
            price {
              amount
              currencyCode
            }
            availableForSale
            image {
              url
            }
          }
        }
      }
    }
  }
` as const;
