import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import {BLOG_CONFIGS} from '~/lib/blog/constants';
import type {Route} from './+types/news._index';

const REDIRECT_TARGET = BLOG_CONFIGS.news.redirectTarget;

/**
 * Legacy /news route - redirects to /general with 301 status.
 * Preserves locale prefix and query parameters.
 */
export async function loader({request}: Route.LoaderArgs) {
  const location = buildLegacyBlogsRedirectLocation({
    request,
    targetSegments: [REDIRECT_TARGET],
    legacySegment: 'news',
  });

  throw redirect(location, {status: 301});
}

export default function NewsCategoryRedirect() {
  return null;
}
