import type {Storefront} from '@shopify/hydrogen';
import {logger} from '~/lib/utils/logger.server';

interface MetaobjectField {
  value?: string | null;
}

interface ProductsInfoBanner {
  id: string;
  content?: MetaobjectField | null;
  startDate?: MetaobjectField | null;
  endDate?: MetaobjectField | null;
}

interface BannerResult {
  banner: ProductsInfoBanner | null;
}

function parseDateField(
  field: MetaobjectField | null | undefined,
): Date | null {
  return field?.value ? new Date(field.value) : null;
}

function isBannerActive(banner: ProductsInfoBanner, now: Date): boolean {
  const startDate = parseDateField(banner.startDate);
  const endDate = parseDateField(banner.endDate);

  const isAfterStart = !startDate || now >= startDate;
  const isBeforeEnd = !endDate || now <= endDate;

  return isAfterStart && isBeforeEnd;
}

export async function getProductsInfoBanner(
  storefront: Storefront,
): Promise<BannerResult> {
  const GET_INFO_BANNER_QUERY = `#graphql
    query GetProductsInfoBanner {
      metaobjects(first: 1, type: "products_info_banner") {
        nodes {
          id
          content: field(key: "content") {
            value
          }
          startDate: field(key: "start_date") {
            value
          }
          endDate: field(key: "end_date") {
            value
          }
        }
      }
    }
  `;

  try {
    const response = await storefront.query(GET_INFO_BANNER_QUERY, {
      cache: storefront.CacheShort(),
    });

    const banners: ProductsInfoBanner[] = response.metaobjects?.nodes ?? [];
    const now = new Date();

    const activeBanner = banners.find((banner) => isBannerActive(banner, now));

    return {banner: activeBanner ?? null};
  } catch (error) {
    logger.error('Error fetching products info banner:', error);
    return {banner: null};
  }
}
