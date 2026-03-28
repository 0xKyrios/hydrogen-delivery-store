import type {Route} from './+types/[sitemap.xml]';
import {getSitemapIndex} from '@shopify/hydrogen';

export async function loader({
  request,
  context: {storefront},
}: Route.LoaderArgs) {
  const response = await getSitemapIndex({
    storefront,
    request,
    types: ['products', 'pages', 'articles', 'blogs'],
  });

  response.headers.set('Cache-Control', 'public, max-age=86400');

  return response;
}
