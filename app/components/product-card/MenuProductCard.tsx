import {Link, useRouteLoaderData} from 'react-router';
import {useMemo, lazy, Suspense} from 'react';
import {isValid, parseISO, startOfDay} from 'date-fns';
import {toZonedTime} from 'date-fns-tz';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  Image,
} from '@shopify/hydrogen';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {
  getNextAvailableDateForTags,
  isProductAvailable,
} from '~/lib/config/orderLogic';
import {ORDER_DEFAULTS} from '~/lib/config/orderDefaults';
import type {RootLoader} from '~/root';
import {Card, CardContent, CardFooter} from '~/components/ui/card';
import {Badge} from '~/components/ui/badge';
import type {EnrichedProduct, MenuProductVariant} from '~/lib/types/product';

const LazyProductCardActions = lazy(() =>
  import('~/components/product-card/ProductCardActions').then((m) => ({
    default: m.ProductCardActions,
  })),
);

export function MenuProductCard({
  product,
  isFirstGroup = false,
}: {
  product: EnrichedProduct;
  isFirstGroup?: boolean;
}) {
  const {selection} = useOrderContext();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const overrides = useMemo(
    () => rootData?.availabilityOverrides ?? [],
    [rootData?.availabilityOverrides],
  );
  const seasonalEvent = rootData?.seasonalEvent ?? null;

  const variantUrl = `/products/${product.handle}`;
  const image = product.featuredImage;

  const allVariants = getAdjacentAndFirstAvailableVariants(product);

  const paidVariants = useMemo(
    () => allVariants.filter((v) => v && Number(v.price?.amount ?? 0) > 0),
    [allVariants],
  );

  const firstAvailableVariant = useMemo<MenuProductVariant | null>(() => {
    return (
      paidVariants.find((v) => v?.availableForSale) ??
      paidVariants[0] ??
      allVariants[0] ??
      null
    );
  }, [paidVariants, allVariants]);

  const hasMultipleVariants = paidVariants.length > 1;

  const hasAddons =
    (product.addonProducts?.references?.nodes?.length ?? 0) > 0 ||
    (product.complimentaryAddons?.references?.nodes?.length ?? 0) > 0;

  const requiresQuickAdd = hasMultipleVariants || hasAddons;

  const productOptions = useMemo(
    () =>
      firstAvailableVariant
        ? getProductOptions({
            ...product,
            selectedOrFirstAvailableVariant: firstAvailableVariant,
          })
        : [],
    [product, firstAvailableVariant],
  );

  const badgeText = product.preset.badgeLabel ?? null;
  const productTags = product.tags ?? [];
  const productType = product.productType;
  const selectedDate = selection?.date;
  const isSelectionCompatible =
    !selectedDate ||
    isProductAvailable(
      productTags,
      selectedDate,
      overrides,
      undefined,
      seasonalEvent,
      productType,
    );
  const nextAvailableDate = useMemo(() => {
    if (!selectedDate || isSelectionCompatible) {
      return null;
    }

    const parsedDate = parseISO(selectedDate);
    if (!isValid(parsedDate)) {
      return null;
    }

    const fromDate = toZonedTime(
      startOfDay(parsedDate),
      ORDER_DEFAULTS.timeZone,
    );

    return getNextAvailableDateForTags({
      fromDate,
      tags: product.tags ?? [],
      overrides,
      seasonalEvent,
      productType,
    });
  }, [
    selectedDate,
    isSelectionCompatible,
    product.tags,
    overrides,
    seasonalEvent,
    productType,
  ]);

  const displayedMinPrice = useMemo(() => {
    if (paidVariants.length === 0) return product.priceRange?.minVariantPrice;

    return paidVariants.reduce((min, v) =>
      Number(v!.price.amount) < Number(min!.price.amount) ? v : min,
    )?.price;
  }, [paidVariants, product.priceRange?.minVariantPrice]);

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 motion-safe:hover:-translate-y-1">
      <Link
        to={variantUrl}
        className="flex flex-1 flex-col cursor-pointer no-underline hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-labelledby={`product-title-${product.id}`}
      >
        <div className="relative aspect-4/3 overflow-hidden sm:aspect-square">
          {image && (
            <Image
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              sizes="(min-width: 1280px) 360px, (min-width: 768px) 280px, 180px"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              loading={isFirstGroup ? 'eager' : 'lazy'}
              fetchPriority={isFirstGroup ? 'high' : 'auto'}
              srcSetOptions={{
                intervals: 5,
                startingWidth: 180,
                incrementSize: 90,
                placeholderWidth: 48,
              }}
            />
          )}
          {badgeText && (
            <Badge className="absolute right-3 top-3 text-[11px]">
              {badgeText}
            </Badge>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-1 px-2.5 pb-1.5 pt-2 sm:gap-1.5 sm:px-3 sm:pb-1.5 sm:pt-2.5">
          <div className="space-y-0.5">
            {product.preset.label && (
              <p className="text-[10px] font-semibold uppercase tracking-wide leading-tight text-primary whitespace-nowrap no-underline">
                {product.preset.label}
              </p>
            )}
            <h3
              id={`product-title-${product.id}`}
              className="line-clamp-2 text-[15px] font-bold leading-tight text-card-foreground sm:text-xl"
            >
              {product.title}
            </h3>
            {displayedMinPrice && (
              <p className="mt-1 whitespace-nowrap text-[14px] font-semibold text-primary sm:mt-2 sm:text-lg">
                {hasMultipleVariants && 'From '}
                <MoneyDisplay data={displayedMinPrice} />
              </p>
            )}
          </div>
        </CardContent>
      </Link>

      <CardFooter className="mt-auto px-2.5 pb-2.5 pt-0 sm:px-3 sm:pb-3 sm:pt-0">
        <Suspense fallback={<div className="min-h-10" aria-hidden="true" />}>
          <LazyProductCardActions
            variant={firstAvailableVariant}
            isSelectionCompatible={isSelectionCompatible}
            requiresQuickAdd={requiresQuickAdd}
            product={product}
            productOptions={productOptions}
            nextAvailableDate={nextAvailableDate}
            selectedDate={selectedDate}
          />
        </Suspense>
      </CardFooter>
    </Card>
  );
}
