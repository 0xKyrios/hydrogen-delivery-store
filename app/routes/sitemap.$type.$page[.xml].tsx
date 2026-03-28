import type {Route} from './+types/sitemap.$type.$page[.xml]';
import {getSitemap} from '@shopify/hydrogen';

export async function loader({
  request,
  params,
  context: {storefront},
}: Route.LoaderArgs) {
  const response = await getSitemap({
    storefront,
    request,
    params,
    getLink: ({type, baseUrl, handle}) => {
      return resolveSitemapLink({type, baseUrl, handle});
    },
  });

  response.headers.set('Cache-Control', `max-age=${60 * 60 * 24}`);

  return response;
}

const BLOG_CATEGORY_PATHS: Record<string, string> = {
  faq: '/faq',
  general: '/general',
  happenings: '/happenings',
};

function resolveSitemapLink({
  type,
  baseUrl,
  handle,
}: {
  type: string;
  baseUrl: string;
  handle?: string;
}) {
  const normalizedType = type.toLowerCase();

  if (!handle) {
    return baseUrl;
  }

  if (normalizedType === 'articles') {
    const path = resolveArticlePath(handle);
    if (path) return `${baseUrl}${path}`;
  }

  if (normalizedType === 'blogs') {
    const blogHandle = handle.split('/').pop() || handle;
    const path = BLOG_CATEGORY_PATHS[blogHandle];
    if (path) return `${baseUrl}${path}`;
  }

  return `${baseUrl}/${type}/${handle}`;
}

function resolveArticlePath(handle: string) {
  const normalized = handle.startsWith('blogs/')
    ? handle.replace(/^blogs\//, '')
    : handle;
  const [blogHandle, articleHandle] = normalized.split('/');

  if (!blogHandle || !articleHandle) return null;

  const categoryPath = BLOG_CATEGORY_PATHS[blogHandle];

  if (!categoryPath) return null;

  return `${categoryPath}/${articleHandle}`;
}
