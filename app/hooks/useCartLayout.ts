import type {CartLayout} from '~/components/CartMain';
import {CART_IMAGE_SIZES} from '~/lib/constants/cart';

/**
 * Hook to centralize responsive layout logic for cart components.
 * Returns computed layout values based on cart layout (drawer vs page).
 */
export function useCartLayout(layout: CartLayout) {
  return {
    isMobile: layout === 'aside',
    imageSize:
      layout === 'aside' ? CART_IMAGE_SIZES.mobile : CART_IMAGE_SIZES.desktop,
  };
}
