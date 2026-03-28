import {Image} from '@shopify/hydrogen';
import type {
  Maybe,
  ProductOptionValueSwatch,
} from '@shopify/hydrogen/storefront-api-types';

interface ProductOptionLabelProps {
  swatch?: Maybe<ProductOptionValueSwatch> | undefined;
  name: string;
}

export function ProductOptionLabel({
  swatch,
  name,
}: ProductOptionLabelProps): JSX.Element {
  const imageData = swatch?.image?.previewImage;
  const color = swatch?.color;

  return (
    <span className="flex items-center gap-2.5 text-[13px] leading-snug font-medium">
      {(imageData || color) && (
        <span
          aria-hidden="true"
          className="flex h-4 w-4 items-center justify-center rounded-full border border-border bg-card md:h-5 md:w-5"
          style={{
            backgroundColor: color || undefined,
          }}
        >
          {imageData ? (
            <Image
              data={imageData}
              alt=""
              className="h-full w-full rounded-full object-cover"
              sizes="(min-width: 768px) 20px, 16px"
            />
          ) : null}
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}
