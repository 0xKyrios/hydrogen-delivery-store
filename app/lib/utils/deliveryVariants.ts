import type {Storefront} from '@shopify/hydrogen';

// Fetch up to 100 variants to handle date-based delivery overrides
// If a store has more than 100 date variants, a warning is logged
const DELIVERY_VARIANT_LIMIT = 100;

const DELIVERY_ANCHOR_QUERY = `#graphql
  query GetDeliveryAnchor($handle: String!) {
    product(handle: $handle) {
      id
      handle
      variants(first: 100) {
        nodes {
          id
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
        }
      }
    }
  }
` as const;

export interface DeliveryVariantInfo {
  variantId: string;
  sku: string;
  availableForSale: boolean;
  price: number;
  currencyCode: string;
  date?: string;
}

export type DeliveryVariantMap = Record<string, DeliveryVariantInfo>;

// Special values that indicate a "default" variant (no date-specific pricing)
const DEFAULT_DATE_VALUES = ['default', 'base', '0000-00-00', 'none', ''];

function extractDateFromVariant(
  variant: {
    selectedOptions?: Array<{name: string | null; value: string | null}> | null;
  } | null,
): string | undefined {
  if (!variant?.selectedOptions) return undefined;

  const dateOption = variant.selectedOptions.find(
    (opt) => opt?.name === 'Date',
  );
  const dateValue = dateOption?.value?.trim();

  // Check if this is a "default" marker value
  if (!dateValue || DEFAULT_DATE_VALUES.includes(dateValue.toLowerCase())) {
    return undefined; // Treat as default (no specific date)
  }

  // Only return if it's a valid date format (YYYY-MM-DD)
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return dateValue;
  }

  return undefined;
}

export async function fetchDeliveryVariants(
  storefront: Storefront,
  handle: string = 'delivery',
  options?: {noCache?: boolean},
): Promise<DeliveryVariantMap> {
  try {
    // Use no caching for validation checks (noCache: true)
    // Use short cache for UI display
    const cacheStrategy = options?.noCache
      ? {mode: 'no-store' as const}
      : storefront.CacheShort();

    const {product} = await storefront.query(DELIVERY_ANCHOR_QUERY, {
      variables: {handle},
      cache: cacheStrategy,
    });

    if (!product?.variants?.nodes) {
      console.warn('[deliveryVariants] No delivery product found');
      return {};
    }

    const variantNodes = product.variants.nodes;
    if (variantNodes.length >= DELIVERY_VARIANT_LIMIT) {
      console.warn(
        `[deliveryVariants] Variant limit reached (${variantNodes.length}/${DELIVERY_VARIANT_LIMIT}). ` +
          'Some date overrides may be missing. Consider pagination or reducing date variants.',
      );
    }

    const map: DeliveryVariantMap = {};
    let defaultCount = 0;

    for (const variant of variantNodes) {
      const info: DeliveryVariantInfo = {
        variantId: variant.id,
        sku: variant.sku || '',
        availableForSale: variant.availableForSale ?? false,
        price: parseFloat(variant.price.amount),
        currencyCode: variant.price.currencyCode,
      };

      const date = extractDateFromVariant(variant);
      if (date) {
        info.date = date;
        map[date] = info;
      } else {
        defaultCount++;
        if (defaultCount > 1) {
          console.warn(
            `[deliveryVariants] Multiple variants without Date option found. ` +
              `Using variant ${variant.id} as default (previous default will be overwritten).`,
          );
        }
        map['default'] = info;
      }
    }

    if (!map['default'] && variantNodes.length > 0) {
      // Use the lowest price variant as fallback default (base delivery rate)
      let lowestPriceVariant = variantNodes[0];
      for (const variant of variantNodes) {
        if (
          parseFloat(variant.price.amount) <
          parseFloat(lowestPriceVariant.price.amount)
        ) {
          lowestPriceVariant = variant;
        }
      }

      console.warn(
        `[deliveryVariants] No default variant found, using lowest price variant (${lowestPriceVariant.id}) as fallback`,
      );

      map['default'] = {
        variantId: lowestPriceVariant.id,
        sku: lowestPriceVariant.sku || '',
        availableForSale: lowestPriceVariant.availableForSale ?? false,
        price: parseFloat(lowestPriceVariant.price.amount),
        currencyCode: lowestPriceVariant.price.currencyCode,
      };
    }

    return map;
  } catch (error) {
    console.error('[deliveryVariants] Failed to fetch variants:', error);
    return {};
  }
}

export function getDeliveryVariantForDate(
  date: string | null,
  variantMap: DeliveryVariantMap,
): DeliveryVariantInfo | null {
  if (!date) {
    return variantMap['default'] ?? null;
  }

  const override = variantMap[date];
  if (override) {
    return override;
  }

  return variantMap['default'] ?? null;
}

export function isDeliveryDateFull(
  date: string,
  variantMap: DeliveryVariantMap,
): boolean {
  const variant = variantMap[date];
  if (!variant) return false;

  // When inventory is tracked with "Sell when out of stock: Off",
  // Shopify sets availableForSale to false when quantity reaches 0
  return !variant.availableForSale;
}

export function getDeliverySurcharge(
  date: string | null,
  variantMap: DeliveryVariantMap,
): number {
  const variant = getDeliveryVariantForDate(date, variantMap);
  if (!variant) return 0;

  const defaultVariant = variantMap['default'];
  const defaultPrice = defaultVariant?.price ?? 0;

  return Math.max(0, variant.price - defaultPrice);
}
