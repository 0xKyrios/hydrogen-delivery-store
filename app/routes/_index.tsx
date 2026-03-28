import type {Route} from './+types/_index';
import {useLoaderData} from 'react-router';
import {HeroSection} from '~/components/home/HeroSection';
import {CommunitySection} from '~/components/home/CommunitySection';
import {FeaturedProductsSection} from '~/components/home/FeaturedProductsSection';
import {StorySection} from '~/components/home/StorySection';
import {MarketingLayout} from '~/components/PageLayout';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {StickyCTA} from '~/components/ui/sticky-cta';
import {MENU_PRODUCT_FRAGMENT} from '~/lib/fragments';
import {SITE} from '~/lib/config/site';

export const meta: Route.MetaFunction = ({data}) => {
  const title = `${SITE.name} | Online Store`;
  const description =
    'Shop our collection of quality products. Available for pickup and delivery.';

  const canonicalUrl = data?.canonicalUrl;
  const baseUrl = data?.baseUrl;
  const socialImage = baseUrl ? `${baseUrl}${SITE.logos.primary}` : undefined;

  return createPageMeta(title, description, {
    canonicalUrl,
    openGraph: {
      title,
      description,
      image: socialImage,
      url: canonicalUrl,
      type: 'website',
    },
    twitter: {
      title,
      description,
      image: socialImage,
    },
  });
};

export async function loader({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const locale = storefront.i18n;
  const canonicalUrl = getCanonicalUrl(request);
  const baseUrl = getBaseUrl(request);

  try {
    // 1. Fetch header first to get shop settings (homepage collection handle)
    const {shop} = await storefront.query(HOMEPAGE_SETTINGS_QUERY, {
      cache: storefront.CacheShort(),
    });

    const homepageCollectionHandle =
      shop?.homepageCollection?.reference?.handle || 'home-page';

    // 2. Fetch the collection using dynamic handle
    const {collection} = await storefront.query(FEATURED_PRODUCTS_QUERY, {
      cache: storefront.CacheShort(),
      variables: {
        country: locale.country,
        language: locale.language,
        handle: homepageCollectionHandle,
      },
    });

    const featuredProducts = collection?.products.nodes || [];
    const featuredCollectionTitle = collection?.title || 'Featured Collection';
    const featuredCollectionDescription =
      collection?.descriptionHtml || collection?.description;

    return {
      prefetchProducts: true,
      featuredProducts,
      featuredCollectionTitle,
      featuredCollectionDescription,
      canonicalUrl,
      baseUrl,
    };
  } catch {
    return {
      prefetchProducts: true,
      featuredProducts: [],
      featuredCollectionTitle: 'Featured Collection',
      featuredCollectionDescription: undefined,
      canonicalUrl,
      baseUrl,
    };
  }
}

const HOMEPAGE_SETTINGS_QUERY = `#graphql
  query HomepageSettings {
    shop {
      homepageCollection: metafield(namespace: "custom", key: "homepage_collection") {
        reference {
          ... on Collection {
            handle
          }
        }
      }
    }
  }
` as const;

const FEATURED_PRODUCTS_QUERY = `#graphql
  query FeaturedProducts(
    $country: CountryCode
    $language: LanguageCode
    $handle: String!
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      title
      description
      descriptionHtml
      products(first: 4) {
        nodes {
          ...MenuProduct
        }
      }
    }
  }
  ${MENU_PRODUCT_FRAGMENT}
` as const;

export default function Homepage() {
  const data = useLoaderData<typeof loader>();

  return (
    <MarketingLayout>
      <div className="space-y-0 pb-0">
        {/* Prefetch products page */}
        {data.prefetchProducts && <link rel="prefetch" href="/products" />}

        <StickyCTA />

        {/* Section 1: Hero */}
        <HeroSection />

        {/* Section 2: Featured Products */}
        <FeaturedProductsSection
          products={data.featuredProducts}
          title={data.featuredCollectionTitle}
          eyebrow="Featured"
          description={data.featuredCollectionDescription}
        />

        {/* Section 3: Story */}
        <StorySection />

        {/* Section 5: Community/Newsletter */}
        <CommunitySection />
      </div>
    </MarketingLayout>
  );
}
