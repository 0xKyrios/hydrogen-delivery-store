import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {ImageIcon} from '~/components/icons/lucide';
import {Badge} from '~/components/ui/badge';
import {cn} from '~/lib/utils';
import {LineItemPriceStack} from '~/components/LineItemPriceStack';
import type {CartLayout} from '~/components/CartMain';
import {aggregateGroupDiscounts} from '~/lib/utils/discounts';
import type {
  CartLine,
  CartLineOption,
  CartLineImage,
  CartLineProduct,
} from './types';
import {CartLineRemoveButton} from './CartLineRemoveButton';
import {CartLineQuantity} from './CartLineQuantity';

export function StandardLineItem({
  layout,
  line,
  product,
  title,
  image,
  lineItemUrl,
  isMobile,
  isModal,
  imageSize,
  isAddon,
  compactAddon,
  onNavigate,
  groupLineIds,
  groupLines,
  visibleOptions,
}: {
  layout: CartLayout;
  line: CartLine;
  product: CartLineProduct;
  title: string;
  image: CartLineImage;
  lineItemUrl: string;
  isMobile: boolean;
  isModal: boolean;
  imageSize: number;
  isAddon: boolean;
  compactAddon: boolean;
  onNavigate: () => void;
  groupLineIds?: string[];
  groupLines?: CartLine[];
  visibleOptions: CartLineOption[];
}) {
  const displayPrice = line?.cost?.totalAmount;
  const originalPrice = line?.cost?.subtotalAmount ?? displayPrice;
  const discounts = line?.discountAllocations?.length
    ? aggregateGroupDiscounts(line, [])
    : [];

  return (
    <div
      className={cn(
        'flex items-start',
        isAddon && !compactAddon && 'ml-3 pl-2 border-l-2 border-border/50',
        isModal ? 'gap-2' : isMobile ? 'gap-2.5 max-w-full' : 'gap-4',
      )}
    >
      {/* Product Image with Remove Button - Hidden for modal and add-ons */}
      {!isModal && !isAddon && (
        <div className="relative shrink-0 overflow-visible">
          {image ? (
            <Link prefetch="intent" to={lineItemUrl} onClick={onNavigate}>
              <Image
                alt={title}
                aspectRatio="1/1"
                data={image}
                height={imageSize}
                loading="lazy"
                width={imageSize}
                className="rounded-lg object-cover transition-opacity hover:opacity-80"
              />
            </Link>
          ) : (
            <div
              className="rounded-lg bg-muted flex items-center justify-center"
              style={{width: imageSize, height: imageSize}}
            >
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
        </div>
      )}
      {/* Remove button for add-ons (no image) */}
      {!isModal && isAddon && !compactAddon && (
        <div className="relative shrink-0 w-4 h-4">
          <CartLineRemoveButton
            lineIds={[line.id]}
            line={line}
            disabled={!!line.isOptimistic}
          />
        </div>
      )}

      {/* Product Details */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col',
          isModal ? 'justify-center py-2' : 'gap-1',
        )}
      >
        {/* Title + Badge */}
        <div className={cn(layout === 'page' && 'space-y-1')}>
          {isModal || isAddon ? (
            <h3
              className={cn(
                'font-medium text-foreground wrap-break-word',
                isModal ? 'text-sm' : isMobile ? 'text-xs' : 'text-lg',
              )}
            >
              {product.title}
            </h3>
          ) : (
            <Link
              prefetch="intent"
              to={lineItemUrl}
              onClick={onNavigate}
              className="block"
            >
              <h3
                className={cn(
                  'font-medium text-foreground wrap-break-word',
                  isMobile ? 'text-xs line-clamp-2' : 'text-lg',
                )}
              >
                {product.title}
              </h3>
            </Link>
          )}

          {/* Selected Options as Badges - hide Default Title */}
          {visibleOptions.length > 0 && (
            <div
              className={cn(
                'flex flex-wrap mt-0.5',
                isModal ? 'gap-1' : isMobile ? 'gap-0.5' : 'gap-1.5',
              )}
            >
              {visibleOptions.map((option) => (
                <Badge
                  key={option.name}
                  variant="default"
                  className={cn(
                    'font-normal transition-none py-0',
                    isModal
                      ? 'text-[9px] px-1.5'
                      : isMobile
                        ? 'text-[9px] px-1'
                        : 'text-xs',
                  )}
                >
                  {option.value}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Quantity Controls + Price Row - Hidden for modal */}
        {!isModal && (
          <div className="flex items-center justify-between">
            <CartLineQuantity
              line={line}
              isMobile={isMobile}
              variant={isAddon ? 'addon' : 'standard'}
              groupLineIds={groupLineIds}
              groupLines={groupLines}
            />
            {displayPrice && (
              <div className="min-w-0">
                <LineItemPriceStack
                  originalPrice={originalPrice}
                  finalPrice={displayPrice}
                  discounts={discounts}
                  isMobile={isMobile}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
