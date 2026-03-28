import type {CartLineComponentData} from '~/lib/cart-groups';
import {TreeItem} from '~/components/CartLineItem';

interface BundleLineComponentProps {
  component: CartLineComponentData;
  price?: React.ReactNode;
}

/**
 * Renders a single component line item from a Shopify Bundle in the cart.
 * These are the sub-products included in a native Shopify Bundle.
 */
export function BundleLineComponent({
  component,
  price,
}: BundleLineComponentProps) {
  const {merchandise, quantity} = component;

  return (
    <TreeItem
      title={merchandise.product.title}
      variantTitle={merchandise.title}
      quantity={quantity}
      price={price}
    />
  );
}
