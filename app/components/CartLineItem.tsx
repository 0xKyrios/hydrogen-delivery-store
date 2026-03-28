import type {CartLayout} from '~/components/CartMain';
import {useVariantUrl} from '~/lib/variants';
import {useAside} from './Aside';
import {Card} from './ui/card';
import {Separator} from './ui/separator';
import {cn} from '~/lib/utils';
import {useCartLayout} from '~/hooks/useCartLayout';

// Re-export from extracted sub-modules for backward compatibility
export {TreeSection, TreeItem} from './cart-line-item/TreeComponents';
export type {AnyCartLine, QuantityDeltaRef} from './cart-line-item/types';
export {
  resolveQuantityDelta,
  getUpdateKey,
  getRemoveKey,
} from './cart-line-item/helpers';
export {StandardLineItem} from './cart-line-item/StandardLineItem';

import type {AnyCartLine} from './cart-line-item/types';
import {StandardLineItem} from './cart-line-item/StandardLineItem';

/**
 * A single line item in the cart. It displays the product image, title, price.
 * It also provides controls to update the quantity or remove the line item.
 */
export function CartLineItem({
  layout,
  line,
  isAddon = false,
  showSeparator = true,
  groupLineIds,
  groupLines,
  noCard = false,
  as = 'li',
}: {
  layout: CartLayout;
  line: AnyCartLine;
  isAddon?: boolean;
  showSeparator?: boolean;
  groupLineIds?: string[];
  groupLines?: AnyCartLine[];
  noCard?: boolean;
  as?: 'li' | 'div';
}) {
  const {merchandise} = line;
  const {product, title, image, selectedOptions} = merchandise;
  const safeSelectedOptions = selectedOptions ?? [];
  const lineItemUrl = useVariantUrl(product.handle, safeSelectedOptions);
  const {close} = useAside();
  const {isMobile, imageSize} = useCartLayout(layout);
  const isModal = layout === 'modal';
  const visibleOptions = safeSelectedOptions.filter(
    (option: {value: string}) => option.value !== 'Default Title',
  );

  function handleLineNavigate() {
    if (!isModal && isMobile) {
      close();
    }
  }

  const content = (
    <StandardLineItem
      layout={layout}
      line={line}
      product={product}
      title={title}
      image={image}
      lineItemUrl={lineItemUrl}
      isMobile={isMobile}
      isModal={isModal}
      imageSize={imageSize}
      isAddon={isAddon}
      compactAddon={false}
      onNavigate={handleLineNavigate}
      groupLineIds={groupLineIds}
      groupLines={groupLines}
      visibleOptions={visibleOptions}
    />
  );

  const isStandardPageLine = !isModal && !isMobile;
  const Root = as;

  if (!isStandardPageLine) {
    return (
      <Root className={cn('overflow-visible', as === 'li' && 'list-none')}>
        {content}
      </Root>
    );
  }

  return (
    <Root
      className={cn(
        'overflow-visible list-none',
        layout === 'page' && 'first:pt-0',
      )}
    >
      {noCard ? (
        content
      ) : (
        <>
          <Card className={cn('p-4', isAddon && 'bg-muted/30')}>{content}</Card>
          {!isAddon && showSeparator && <Separator className="my-4" />}
        </>
      )}
    </Root>
  );
}
