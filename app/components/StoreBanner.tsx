interface Banner {
  id: string;
  message: { value: string };
  startDate?: { value: string } | null;
  endDate?: { value: string } | null;
}

interface StoreBannerProps {
  banners: Banner[];
}

export function StoreBanner({banners}: StoreBannerProps) {
  if (banners.length === 0) {
    return null;
  }

  return (
    <div className="store-banner-container">
      {banners.map((banner) => (
        <div
          key={banner.id}
          className="bg-primary text-white text-center py-3 px-5 text-sm leading-tight w-full shadow-sm"
          dangerouslySetInnerHTML={{__html: banner.message.value}}
        />
      ))}
    </div>
  );
}

export async function getBannerData(storefront: any) {
  const GET_BANNERS_QUERY = `#graphql
    query GetActiveBanners {
      metaobjects(first: 10, type: "banner") {
        nodes {
          id
          message: field(key: "message") {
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
    const response = await storefront.query(GET_BANNERS_QUERY, {
      cache: storefront.CacheShort(), // Banners change frequently, use short cache
    });

    // Hydrogen returns data directly in response.metaobjects.nodes
    const allBanners = response.metaobjects?.nodes || [];

    // Filter banners server-side based on dates
    const now = new Date();
    const activeBanners = allBanners.filter((banner: Banner) => {
      const startDate = banner.startDate?.value ? new Date(banner.startDate.value) : null;
      const endDate = banner.endDate?.value ? new Date(banner.endDate.value) : null;

      const isAfterStart = !startDate || now >= startDate;
      const isBeforeEnd = !endDate || now <= endDate;

      return isAfterStart && isBeforeEnd;
    });

    return { banners: activeBanners };
  } catch (error) {
    console.error('Error fetching banners:', error);
    return { banners: [] };
  }
}