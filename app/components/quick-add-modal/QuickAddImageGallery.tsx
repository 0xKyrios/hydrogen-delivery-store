import {useState, useCallback, useEffect, useMemo} from 'react';
import {Image} from '@shopify/hydrogen';
import type {MenuProductFragment} from 'storefrontapi.generated';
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

type ImageNode = NonNullable<MenuProductFragment['images']['nodes'][number]>;

type QuickAddImageGalleryProps = {
  images?: MenuProductFragment['images']['nodes'] | null;
  productTitle: string;
  featuredImage?: MenuProductFragment['featuredImage'];
};

export function QuickAddImageGallery({
  images,
  productTitle,
  featuredImage,
}: QuickAddImageGalleryProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const uniqueImages = useMemo(() => {
    const imageMap = new Map<string, ImageNode>();

    if (featuredImage?.id && featuredImage.url) {
      imageMap.set(featuredImage.id, featuredImage as ImageNode);
    }

    (images ?? []).forEach((img) => {
      if (img?.id && img?.url) {
        imageMap.set(img.id, img);
      }
    });

    return Array.from(imageMap.values());
  }, [images, featuredImage]);

  const handleSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on('select', handleSelect);
    return () => {
      api.off('select', handleSelect);
    };
  }, [api, handleSelect]);

  // No images - show fallback
  if (uniqueImages.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <span className="text-sm text-muted-foreground">
          No image available
        </span>
      </div>
    );
  }

  if (uniqueImages.length === 1) {
    const image = uniqueImages[0];
    return (
      <Image
        alt={image.altText || `${productTitle} product image`}
        data={image}
        sizes="(min-width: 768px) 448px, 100vw"
        className="h-full w-full object-cover"
        loading="eager"
        fetchPriority="high"
        srcSetOptions={DEFAULT_SRC_SET_OPTIONS}
      />
    );
  }

  // Multiple images - use carousel with dots
  return (
    <div className="relative h-full w-full">
      <Carousel
        setApi={setApi}
        className="h-full w-full [&>div]:h-full"
        opts={{
          loop: true,
          align: 'start',
        }}
      >
        <CarouselContent className="h-full ml-0">
          {uniqueImages.map((image, index) => {
            const imageKey =
              image.id ?? image.url ?? image.altText ?? `image-${index}`;
            return (
              <CarouselItem key={imageKey} className="h-full pl-0">
                <Image
                  alt={image.altText || `${productTitle} image ${index + 1}`}
                  data={image}
                  sizes="(min-width: 768px) 448px, 100vw"
                  className="h-full w-full object-cover"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  srcSetOptions={DEFAULT_SRC_SET_OPTIONS}
                />
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <CarouselPrevious className="left-3 h-8 w-8 bg-white/60 hover:bg-white text-black border-0 backdrop-blur-md shadow-sm transition-all" />
        <CarouselNext className="right-3 h-8 w-8 bg-white/60 hover:bg-white text-black border-0 backdrop-blur-md shadow-sm transition-all" />
      </Carousel>

      {count > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-2 px-4">
          {Array.from({length: count}, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => api?.scrollTo(index)}
              className={cn(
                'h-2 w-2 rounded-full transition-all',
                current === index
                  ? 'bg-white w-6 opacity-90'
                  : 'bg-white/50 hover:bg-white/70',
              )}
              aria-label={`Go to ${productTitle} image ${index + 1} of ${count}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
