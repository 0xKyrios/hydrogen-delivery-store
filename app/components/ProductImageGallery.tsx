import {useState, useEffect, useCallback} from 'react';
import {Image} from '@shopify/hydrogen';
import type {
  ProductVariantFragment,
  ProductFragment,
} from 'storefrontapi.generated';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from '~/components/ui/carousel';
import {cn} from '~/lib/utils';

const DEFAULT_SRC_SET_OPTIONS = {
  intervals: 6,
  startingWidth: 200,
  incrementSize: 160,
  placeholderWidth: 120,
} as const;

type ProductImageGalleryProps = {
  variant: ProductVariantFragment | null | undefined;
  product: ProductFragment;
};

export function ProductImageGallery({
  variant,
  product,
}: ProductImageGalleryProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  // Build unique images: variant first, then product images (deduplicated by ID)
  const variantImage = variant?.image;
  const imageMap = new Map<string, NonNullable<typeof variantImage>>();

  if (variantImage?.id) {
    imageMap.set(variantImage.id, variantImage);
  }

  (product.images?.nodes || []).forEach((img) => {
    if (img?.id) imageMap.set(img.id, img);
  });

  const uniqueImages = Array.from(imageMap.values());

  const handleSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on('select', handleSelect);
    return () => {
      api.off('select', handleSelect);
    };
  }, [api, handleSelect]);

  if (uniqueImages.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
        Image coming soon
      </div>
    );
  }

  // Single image - no carousel needed
  if (uniqueImages.length === 1) {
    const image = uniqueImages[0];
    return (
      <div className="relative aspect-square overflow-hidden rounded-lg">
        <Image
          alt={image.altText || `${product.title} product image`}
          data={image}
          aspectRatio="1/1"
          sizes="(min-width: 1024px) 540px, 90vw"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          srcSetOptions={DEFAULT_SRC_SET_OPTIONS}
        />
      </div>
    );
  }

  // Multiple images - use carousel
  return (
    <div className="space-y-4">
      <Carousel
        setApi={setApi}
        className="w-full"
        opts={{
          loop: true,
          align: 'start',
        }}
      >
        <CarouselContent>
          {uniqueImages.map((image, index) => {
            const imageKey =
              image.id ?? image.url ?? image.altText ?? product.handle;
            return (
              <CarouselItem key={imageKey}>
                <div className="relative aspect-square overflow-hidden rounded-lg">
                  <Image
                    alt={image.altText || `${product.title} image ${index + 1}`}
                    data={image}
                    aspectRatio="1/1"
                    sizes="(min-width: 1024px) 540px, 90vw"
                    className="h-full w-full object-cover"
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    srcSetOptions={DEFAULT_SRC_SET_OPTIONS}
                  />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <CarouselPrevious className="hidden lg:flex left-4 bg-white/50 hover:bg-white text-black border-0 backdrop-blur-md shadow-sm transition-all" />
        <CarouselNext className="hidden lg:flex right-4 bg-white/50 hover:bg-white text-black border-0 backdrop-blur-md shadow-sm transition-all" />
      </Carousel>

      {/* Dot indicators */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-2 py-2">
          {Array.from({length: count}, (_, idx) => `dot-${idx + 1}`).map(
            (dotKey, index) => (
              <button
                key={`${product.handle}-${dotKey}`}
                type="button"
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  'h-2 w-2 rounded-full transition-all',
                  current === index
                    ? 'bg-primary w-6'
                    : 'bg-border hover:bg-border/60',
                )}
                aria-label={`Go to ${product.title} image ${index + 1} of ${count}`}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}
