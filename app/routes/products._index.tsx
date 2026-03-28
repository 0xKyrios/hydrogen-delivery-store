import {useLoaderData, Link} from 'react-router';
import {useMemo, useState} from 'react';
import {useNonce} from '@shopify/hydrogen';
import type {Route} from './+types/products._index';
import type * as StorefrontAPI from '@shopify/hydrogen/storefront-api-types';

import {
  PRODUCT_CATEGORY_CONFIGS,
  PRODUCT_CATEGORY_ORDER,
  type ProductCategoryKey,
} from '~/lib/config/productCategories';
import {MarketingLayout} from '~/components/PageLayout';
import {
  ProductNavigation,
  NAVIGATION_ITEMS,
  NAVIGATION_CONFIG,
  ProductNavigationErrorBoundary,
  MobileChips,
  useNavigationScroll,
  useProductNavigationAnalytics,
} from '~/components/product-navigation';
import {Button} from '~/components/ui/button';
import {InfoCallout} from '~/components/InfoCallout';

import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {getProductsInfoBanner} from '~/lib/services/productsInfoBanner.server';
import {SeoJsonLd} from '~/components/SeoJsonLd';
import {
  buildBreadcrumbListJsonLd,
  buildItemListJsonLd,
} from '~/lib/utils/seoJsonLd';
import {MENU_PRODUCT_FRAGMENT} from '~/lib/fragments';
import {isSeasonalProduct} from '~/lib/utils/seasonalDates';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import {ANCHOR_PRODUCT_HANDLES} from '~/lib/config/anchorProducts';
import {SITE} from '~/lib/config/site';
import {
  type MenuProduct,
  type EnrichedProduct,
  type GroupedProducts,
} from '~/lib/types/product';
import {enrichProduct} from '~/lib/utils/product';
import {MenuProductCard} from '~/components/product-card/MenuProductCard';

export const meta: Route.MetaFunction = ({data}) => {
  const socialImage = data?.baseUrl
    ? `${data.baseUrl}${SITE.logos.primary}`
    : undefined;

  return createPageMeta(
    'Menu',
    'Explore our menu of premium products. Available for pickup and delivery.',
    {
      canonicalUrl: data?.canonicalUrl,
      openGraph: {
        image: socialImage,
        url: data?.canonicalUrl,
        type: 'website',
      },
      twitter: {
        image: socialImage,
      },
    },
  );
};

export async function loader(args: Route.LoaderArgs) {
  const {storefront} = args.context;
  const canonicalUrl = getCanonicalUrl(args.request);
  const baseUrl = getBaseUrl(args.request);

  const {getSeasonalEvent} =
    await import('~/lib/services/seasonalEvent.server');

  const [{products}, seasonalEvent, {banner}] = await Promise.all([
    storefront.query(MENU_PRODUCTS_QUERY, {
      variables: {
        first: 40,
        sortKey: 'CREATED_AT' as StorefrontAPI.ProductSortKeys,
        reverse: true,
      },
    }),
    getSeasonalEvent(storefront),
    getProductsInfoBanner(storefront),
  ]);

  // Fetch product IDs from the active seasonal collection (if any)
  let seasonalProductIds: Set<string> = new Set();
  if (seasonalEvent) {
    const {collection} = await storefront.query(
      SEASONAL_COLLECTION_PRODUCT_IDS_QUERY,
      {
        variables: {handle: seasonalEvent.collectionHandle},
        cache: storefront.CacheLong(),
      },
    );
    seasonalProductIds = new Set(
      collection?.products?.nodes?.map((p: {id: string}) => p.id) ?? [],
    );
  }

  const nodes = products?.nodes ?? [];
  const menuProducts = nodes.filter(
    (p: MenuProduct | null | undefined): p is MenuProduct => {
      if (!p) return false;
      return !ANCHOR_PRODUCT_HANDLES.includes(
        p.handle as (typeof ANCHOR_PRODUCT_HANDLES)[number],
      );
    },
  );

  const groups = groupProductsByExperience(
    menuProducts,
    seasonalEvent,
    seasonalProductIds,
  );

  return {groups, canonicalUrl, baseUrl, seasonalEvent, infoBanner: banner};
}

export function groupProductsByExperience(
  products: MenuProduct[],
  seasonalEvent: SeasonalEvent | null,
  seasonalProductIds: Set<string>,
): GroupedProducts {
  const buckets: Record<ProductCategoryKey, EnrichedProduct[]> = {
    seasonal: [],
    featured: [],
    standard: [],
    limited: [],
    accessories: [],
    default: [],
  };

  for (const product of products) {
    const tags = product.tags ?? [];
    const isSeasonal = isSeasonalProduct(tags);

    // Skip seasonal products not in the active collection
    // When no event is active, seasonalProductIds is empty, so all seasonal products are skipped
    if (isSeasonal && !seasonalProductIds.has(product.id)) {
      continue;
    }

    const enriched = enrichProduct(product);
    buckets[enriched.preset.highlightSet].push(enriched);
  }

  return PRODUCT_CATEGORY_ORDER.map((key) => {
    const mapping = PRODUCT_CATEGORY_CONFIGS[key];
    const title =
      key === 'seasonal' && seasonalEvent
        ? seasonalEvent.sectionTitle
        : mapping.title;

    return {
      key,
      title,
      subtitle: mapping.subtitle,
      products: buckets[key],
    };
  }).filter((group) => group.products.length > 0);
}

export default function ProductsPage() {
  const nonce = useNonce();
  const {groups, baseUrl, canonicalUrl, infoBanner} =
    useLoaderData<typeof loader>();

  const hasUrlData = baseUrl && canonicalUrl;

  const breadcrumbJsonLd = hasUrlData
    ? buildBreadcrumbListJsonLd([
        {name: 'Home', url: baseUrl, position: 1},
        {name: 'Menu', url: canonicalUrl, position: 2},
      ])
    : undefined;

  const itemListJsonLd = hasUrlData
    ? buildItemListJsonLd(
        groups
          .flatMap((group) => group.products)
          .map((product, index) => ({
            name: product.title,
            url: `${baseUrl}/products/${product.handle}`,
            position: index + 1,
          })),
      )
    : undefined;

  const availableNavItems = useMemo(
    () =>
      NAVIGATION_ITEMS.filter((item) =>
        groups.some((group) => group.key === item.id),
      ),
    [groups],
  );

  const mobileNavItems = useMemo(() => {
    const extrasItem = availableNavItems.find((item) => item.id === 'default');
    const otherItems = availableNavItems.filter(
      (item) => item.id !== 'default',
    );

    if (otherItems.length <= 4) {
      return [...otherItems, ...(extrasItem ? [extrasItem] : [])];
    }

    return otherItems.slice(0, 5);
  }, [availableNavItems]);

  const {activeId, scrollToSection} = useNavigationScroll({
    items: availableNavItems,
  });
  const {trackNavigationClick} = useProductNavigationAnalytics();

  const activeItem = availableNavItems.find((item) => item.id === activeId);

  return (
    <MarketingLayout>
      {breadcrumbJsonLd && <SeoJsonLd data={breadcrumbJsonLd} nonce={nonce} />}
      {itemListJsonLd && <SeoJsonLd data={itemListJsonLd} nonce={nonce} />}
      <h1 className="sr-only">Menu</h1>
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {activeItem ? `Now viewing ${activeItem.label} section` : ''}
      </div>
      <div className="bg-background text-foreground">
        <div className="mx-auto max-w-6xl px-4 pb-32 pt-3 sm:px-6 sm:pb-24 sm:pt-4 lg:px-8 lg:pb-20">
          <div className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-x-8 lg:gap-y-8">
            <ProductNavigationErrorBoundary
              fallback={<div className="hidden lg:block w-55" />}
            >
              <ProductNavigation
                items={availableNavItems}
                activeId={activeId}
                scrollToSection={scrollToSection}
                desktopClassName="mt-4"
              />
            </ProductNavigationErrorBoundary>

            <div className="space-y-4 sm:space-y-6">
              {infoBanner?.content?.value && (
                <InfoCallout
                  content={infoBanner.content.value}
                  className="lg:max-w-none"
                />
              )}
              <div className="space-y-2 sm:space-y-3">
                {groups.length ? (
                  groups.map((group, index) => (
                    <MenuSection
                      key={group.key}
                      group={group}
                      isFirstGroup={index === 0}
                    />
                  ))
                ) : (
                  <EmptyState />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 pointer-events-none lg:hidden">
        <MobileChips
          items={mobileNavItems}
          activeId={activeId}
          onItemClick={(anchor, itemId, itemLabel, navigationType) => {
            trackNavigationClick(itemId, itemLabel, navigationType);
            scrollToSection(anchor);
          }}
          className="pointer-events-auto"
        />
      </div>
    </MarketingLayout>
  );
}

const MENU_SECTION_SCROLL_OFFSET = NAVIGATION_CONFIG.desktop.sidebarOffset;

function SectionLabel({children}: {children: React.ReactNode}) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary sm:text-[11px]">
      {children}
    </p>
  );
}

function MenuSection({
  group,
  isFirstGroup,
}: {
  group: GroupedProducts[number];
  isFirstGroup: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filterCategories = useMemo(() => {
    const categories = new Set<string>();
    group.products.forEach((p) => {
      p.filterCategories?.forEach((category) => {
        categories.add(category);
      });
    });
    return Array.from(categories).sort();
  }, [group.products]);

  const filteredProducts = useMemo(() => {
    if (!activeFilter) return group.products;
    return group.products.filter((product) =>
      product.filterCategories?.includes(activeFilter),
    );
  }, [group.products, activeFilter]);

  return (
    <section
      id={group.key}
      className="space-y-2 sm:space-y-3"
      style={{scrollMarginTop: MENU_SECTION_SCROLL_OFFSET}}
      aria-labelledby={`${group.key}-heading`}
    >
      <div className="mx-auto max-w-3xl text-center">
        <SectionLabel>{group.subtitle}</SectionLabel>
        <h2
          id={`${group.key}-heading`}
          className="mt-0.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          {group.title}
        </h2>
      </div>

      {filterCategories.length > 0 && (
        <div>
          <div className="scrollbar-hide scroll-fade-right flex justify-start gap-2.5 overflow-x-auto py-1 pr-8 sm:flex-wrap sm:justify-center sm:gap-2 sm:pr-0">
            <Button
              variant={activeFilter === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter(null)}
              className="h-7 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap"
              aria-pressed={activeFilter === null}
            >
              All
            </Button>
            {filterCategories.map((category) => (
              <Button
                key={category}
                variant={activeFilter === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(category)}
                className="h-7 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap"
                aria-pressed={activeFilter === category}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-3">
        {filteredProducts.map((product, index) => (
          <MenuProductCard
            key={product.id}
            product={product}
            isFirstGroup={isFirstGroup && index < 3}
          />
        ))}
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <section className="rounded-3xl border border-border/30 bg-card px-8 py-14 text-center shadow-sm">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">
        Menu coming soon
      </h2>
      <p className="mt-4 text-base text-muted-foreground">
        We are updating the menu. Please check back shortly or explore our
        featured products on the home page.
      </p>
      <div className="mt-6 flex justify-center">
        <Button asChild size="lg">
          <Link to="/">Return Home</Link>
        </Button>
      </div>
    </section>
  );
}

const MENU_PRODUCTS_QUERY = `#graphql
  query MenuProducts(
    $country: CountryCode
    $language: LanguageCode
    $first: Int = 40
    $sortKey: ProductSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: $sortKey, reverse: $reverse) {
      nodes {
        ...MenuProduct
      }
    }
  }
  ${MENU_PRODUCT_FRAGMENT}
` as const;

const SEASONAL_COLLECTION_PRODUCT_IDS_QUERY = `#graphql
  query SeasonalCollectionProductIds(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 50) {
        nodes {
          id
        }
      }
    }
  }
` as const;
