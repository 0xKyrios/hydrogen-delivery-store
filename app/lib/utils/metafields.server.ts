import type {ProductMetafields} from '~/lib/types/order';

export function parseProductMetafields(product: any): ProductMetafields {
  const blackoutValue = extractBlackoutValue(product);

  return {
    blackoutDates: parseList(blackoutValue),
  };
}

function parseList(value: any): string[] | null {
  if (Array.isArray(value)) return value.map((v) => String(v));
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map((v) => String(v)) : null;
    } catch {
      return value.split(',').map((s) => s.trim());
    }
  }
  return null;
}

function extractBlackoutValue(product: any): unknown {
  if (!product) return null;

  if (product.blackout_dates?.value) {
    return product.blackout_dates.value;
  }

  if (Array.isArray(product.metafields)) {
    const match = product.metafields.find((field: any) => {
      return field?.key === 'blackout_dates' && field?.namespace === 'custom';
    });
    return match?.value ?? null;
  }

  return null;
}
