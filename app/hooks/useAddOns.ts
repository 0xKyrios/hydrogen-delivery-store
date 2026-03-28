import {useState, useCallback, useMemo} from 'react';
import type {
  AddonVariantRef,
  AddOnCartLineInput,
  ComplimentaryAddon,
} from '~/components/product-addons/types';
import {ADDON_QUANTITY_MAX} from '~/components/product-addons/constants';
import {BUNDLE_ID_ATTRIBUTE_KEY} from '~/lib/cart-groups';

interface UseAddOnsReturn {
  quantities: Map<string, number>;
  totalPrice: number;
  selectedCount: number;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearAll: () => void;
  /**
   * Generate cart lines for add-ons with parent relationship.
   * @param parentMerchandiseId - The variant ID of the parent product
   * @param bundleId - Optional bundle ID to link parent/children
   */
  getCartLines: (
    parentMerchandiseId: string,
    bundleId?: string,
  ) => AddOnCartLineInput[];
}

function createAddOnLine(
  variant: AddonVariantRef | ComplimentaryAddon,
  quantity: number,
  parentMerchandiseId: string,
  bundleId?: string,
): AddOnCartLineInput {
  return {
    merchandiseId: variant.id,
    quantity,
    parent: {merchandiseId: parentMerchandiseId},
    selectedVariant: {
      id: variant.id,
      title: variant.title,
      price: variant.price,
      product: {
        id: variant.product.id,
        title: variant.product.title,
        handle: variant.product.handle,
        tags: variant.product.tags ?? undefined,
      },
    },
    attributes: bundleId
      ? [{key: BUNDLE_ID_ATTRIBUTE_KEY, value: bundleId}]
      : [],
  };
}

/**
 * Hook to manage add-on variant quantities and cart line generation.
 * Provides methods to update quantities, calculate totals, and generate cart lines.
 */
export function useAddOns(
  addonVariants: AddonVariantRef[],
  mainQuantity = 1,
): UseAddOnsReturn {
  const [quantities, setQuantities] = useState<Map<string, number>>(new Map());
  const lineMultiplier = Math.max(1, mainQuantity);

  // Build variant lookup map (keyed by variant ID)
  const variantMap = useMemo(() => {
    const map = new Map<string, AddonVariantRef>();
    for (const variant of addonVariants) {
      map.set(variant.id, variant);
    }
    return map;
  }, [addonVariants]);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setQuantities((prev) => {
      const next = new Map(prev);
      if (quantity <= 0) {
        next.delete(variantId);
      } else {
        next.set(variantId, Math.min(quantity, ADDON_QUANTITY_MAX));
      }
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setQuantities(new Map());
  }, []);

  const totalPrice = useMemo(() => {
    let total = 0;
    for (const [variantId, qty] of quantities) {
      const variant = variantMap.get(variantId);
      if (variant?.price && variant.availableForSale) {
        total += Number(variant.price.amount) * qty;
      }
    }
    return total * lineMultiplier;
  }, [lineMultiplier, quantities, variantMap]);

  const selectedCount = useMemo(() => {
    let total = 0;
    for (const qty of quantities.values()) {
      total += qty;
    }
    return total;
  }, [quantities]);

  /**
   * Generate cart lines for add-ons with native parent relationship.
   * Uses Storefront API 2025-10 nested cart lines - children are auto-removed with parent.
   */
  const getCartLines = useCallback(
    (parentMerchandiseId: string, bundleId?: string): AddOnCartLineInput[] => {
      const lines: AddOnCartLineInput[] = [];

      for (const [variantId, qty] of quantities) {
        if (qty <= 0) continue;
        const variant = variantMap.get(variantId);
        if (!variant?.availableForSale) continue;

        lines.push(
          createAddOnLine(
            variant,
            qty * lineMultiplier,
            parentMerchandiseId,
            bundleId,
          ),
        );
      }

      return lines;
    },
    [lineMultiplier, quantities, variantMap],
  );

  return {
    quantities,
    totalPrice,
    selectedCount,
    updateQuantity,
    clearAll,
    getCartLines,
  };
}

/**
 * Build complimentary add-on cart lines with native parent relationship.
 * Uses Storefront API 2025-10 nested cart lines - children are auto-removed with parent.
 */
export function buildComplimentaryCartLines(
  complimentaryVariants: ComplimentaryAddon[],
  parentMerchandiseId: string,
  quantity: number,
  bundleId?: string,
): AddOnCartLineInput[] {
  return complimentaryVariants
    .filter((variant) => variant.availableForSale)
    .map((variant) =>
      createAddOnLine(variant, quantity, parentMerchandiseId, bundleId),
    );
}
