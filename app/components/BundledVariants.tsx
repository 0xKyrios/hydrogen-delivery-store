import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {ProductVariantComponent} from '@shopify/hydrogen/storefront-api-types';
import {cn} from '~/lib/utils';
import {Badge} from '~/components/ui/badge';

interface BundledVariantsProps {
  variants: ProductVariantComponent[];
  className?: string;
  title?: string;
}

/**
 * A component that displays the variants included in a bundle product.
 * Shows thumbnails, titles, and quantities for each bundled item.
 * Used on product pages for Shopify Bundles app bundles.
 */
export function BundledVariants({
  variants,
  className,
  title = "What's Included",
}: BundledVariantsProps) {
  if (!variants?.length) return null;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="max-w-md">
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
        <ul className="space-y-2">
        {variants.map(({productVariant, quantity}) => {
          if (!productVariant) return null;
          const url = `/products/${productVariant.product?.handle}`;
          const imageData = productVariant.image as {
            url?: string;
            altText?: string | null;
          } | null;

          return (
            <li key={productVariant.id}>
              <Link
                to={url}
                className="flex items-start gap-2 rounded-lg px-2 py-2 no-underline transition-colors hover:bg-muted/50"
              >
                {imageData?.url ? (
                  <Image
                    alt={imageData.altText || productVariant.title}
                    aspectRatio="1/1"
                    height={40}
                    loading="lazy"
                    width={40}
                    data={imageData as Parameters<typeof Image>[0]['data']}
                    className="h-10 w-10 rounded-md object-cover"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">?</span>
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="min-w-0 text-sm font-medium text-foreground wrap-break-word leading-tight">
                    <span className="tabular-nums">{quantity} × </span>
                    {productVariant.product?.title}
                  </div>
                  {productVariant.title !== 'Default Title' && (
                    <Badge
                      variant="default"
                      className="w-fit font-normal transition-none py-0 text-[8px] px-1"
                    >
                      {productVariant.title}
                    </Badge>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
        </ul>
      </div>
    </div>
  );
}
