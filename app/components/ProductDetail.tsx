import {useEffect, useMemo} from 'react';
import {useLoaderData} from 'react-router';
import {
  Analytics,
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  useNonce,
  useOptimisticVariant,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import type {ProductVariantComponent} from '@shopify/hydrogen/storefront-api-types';
import {BundledVariants} from '~/components/BundledVariants';
import {ProductDescription} from '~/components/ProductDescription';
import {ProductForm} from '~/components/ProductForm';
import {ProductImageGallery} from '~/components/ProductImageGallery';
import {ProductPrice} from '~/components/ProductPrice';
import {SeoJsonLd} from '~/components/SeoJsonLd';
import {Alert, AlertDescription} from '~/components/ui/alert';
import {useAnalytics} from '~/hooks/useAnalytics';
import {deriveProductExperience} from '~/lib/productExperience';
import {PAGE_CONTAINER_CLASSES} from '~/lib/constants/layout';
import {cn} from '~/lib/utils';
import {extractFirstParagraph} from '~/lib/utils/product';
import {
  formatDisplayDateWithWeekday,
  parseDateOnlyUtc,
} from '~/lib/utils/dateFormatting';
import {
  getAvailabilityContext,
  getAvailabilityMessage,
} from '~/lib/utils/availabilityMessages';
import {
  buildBreadcrumbListJsonLd,
  buildProductJsonLd,
} from '~/lib/utils/seoJsonLd';
import type {loader} from '~/routes/products.$handle';

export function ProductDetail() {
  const nonce = useNonce();
  const {
    product,
    availability,
    selectedDate,
    canonicalUrl,
    baseUrl,
    seasonalEvent,
  } = useLoaderData<typeof loader>();

  const {candidateVariants, defaultVariant} = useMemo(() => {
    const variants = getAdjacentAndFirstAvailableVariants(product);
    const shopifyDefault = product.selectedOrFirstAvailableVariant;

    if (shopifyDefault && Number(shopifyDefault.price?.amount ?? 0) > 0) {
      return {
        candidateVariants: variants,
        defaultVariant: shopifyDefault,
      };
    }

    const firstPaidVariant = variants.find(
      (variant) =>
        variant?.availableForSale && Number(variant.price?.amount ?? 0) > 0,
    );

    return {
      candidateVariants: variants,
      defaultVariant:
        (firstPaidVariant as typeof shopifyDefault) ?? shopifyDefault,
    };
  }, [product]);

  const selectedVariant = useOptimisticVariant(
    defaultVariant,
    candidateVariants,
  );

  useSelectedOptionInUrlParam(selectedVariant?.selectedOptions ?? []);

  const {trackViewItem} = useAnalytics();

  useEffect(() => {
    trackViewItem(
      product.id,
      product.title,
      selectedVariant,
      product.vendor || undefined,
      candidateVariants.length > 1,
    );
  }, [
    product.id,
    product.title,
    product.vendor,
    candidateVariants.length,
    selectedVariant,
    trackViewItem,
  ]);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const experience = deriveProductExperience(
    product.tags ?? [],
    product.productType,
  );

  const shortDescription = extractFirstParagraph(product.description);

  // Bundle detection (Shopify Bundles app)
  const isBundle = Boolean(selectedVariant?.requiresComponents);
  const bundledVariants = isBundle
    ? (selectedVariant?.components?.nodes as
        | ProductVariantComponent[]
        | undefined)
    : null;

  const price = selectedVariant?.price;
  const compareAtPrice = selectedVariant?.compareAtPrice;
  const imageUrl =
    product.featuredImage?.url || product.images?.nodes?.[0]?.url;
  const breadcrumbJsonLd =
    baseUrl && canonicalUrl
      ? buildBreadcrumbListJsonLd([
          {name: 'Home', url: baseUrl, position: 1},
          {name: 'Menu', url: `${baseUrl}/products`, position: 2},
          {name: product.title, url: canonicalUrl, position: 3},
        ])
      : undefined;
  const productJsonLd = canonicalUrl
    ? buildProductJsonLd({
        name: product.title,
        description: product.seo?.description || shortDescription || undefined,
        url: canonicalUrl,
        imageUrl,
        sku: selectedVariant?.sku || undefined,
        brand: product.vendor || undefined,
        price: price?.amount || undefined,
        priceCurrency: price?.currencyCode || undefined,
        availability: selectedVariant?.availableForSale
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      })
    : undefined;

  return (
    <div className="bg-background text-foreground">
      {breadcrumbJsonLd && <SeoJsonLd data={breadcrumbJsonLd} nonce={nonce} />}
      {productJsonLd && <SeoJsonLd data={productJsonLd} nonce={nonce} />}
      <section className={cn(PAGE_CONTAINER_CLASSES, 'pt-0')}>
        <div className="grid gap-5 sm:gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12 min-w-0">
          <div className="space-y-4 min-w-0">
            <ProductImageGallery variant={selectedVariant} product={product} />
          </div>

          <div className="flex flex-col gap-4 min-w-0">
            <div className="space-y-3">
              {experience.label ? (
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {experience.label}
                </p>
              ) : null}
              <h1 className="text-2xl font-bold leading-tight sm:text-4xl">
                {product.title}
              </h1>
              <div className="space-y-2 pt-0.5">
                <ProductPrice
                  price={price}
                  compareAtPrice={compareAtPrice}
                  tone="product"
                />
              </div>
              {isBundle && bundledVariants && bundledVariants.length > 0 && (
                <BundledVariants variants={bundledVariants} className="pt-2" />
              )}
            </div>

            {!availability.available && (
              <Alert className="border-red-500/40 bg-transparent text-red-700/80">
                <AlertDescription className="space-y-2">
                  <p className="font-medium text-red-700/80">
                    {getAvailabilityMessage(availability, seasonalEvent) ??
                      'Unavailable for your selected date.'}
                  </p>
                  {getAvailabilityContext(availability, seasonalEvent)}
                  {availability.nextAvailableDate && selectedDate && (
                    <p className="text-xs font-medium text-red-700/70">
                      Unavailable on{' '}
                      {formatDisplayDateWithWeekday(
                        parseDateOnlyUtc(selectedDate),
                      )}
                    </p>
                  )}
                  {availability.nextAvailableDate && (
                    <p className="text-xs font-medium text-red-700/70">
                      Next available:{' '}
                      {formatDisplayDateWithWeekday(
                        parseDateOnlyUtc(availability.nextAvailableDate),
                      )}
                    </p>
                  )}
                </AlertDescription>
              </Alert>
            )}

            <ProductForm
              productOptions={productOptions}
              selectedVariant={selectedVariant}
              availability={availability}
              addonVariants={product.addonProducts?.references?.nodes ?? []}
              complimentaryVariants={
                product.complimentaryAddons?.references?.nodes ?? []
              }
              isBundle={isBundle}
            />

            {product.descriptionHtml ? (
              <ProductDescription
                descriptionHtml={product.descriptionHtml}
                className="pt-1"
              />
            ) : shortDescription ? (
              <p className="text-base leading-relaxed text-foreground sm:text-lg">
                {shortDescription}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}
