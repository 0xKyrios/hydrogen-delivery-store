import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import {BLOG_CONFIGS} from '~/lib/blog/constants';
import type {Route} from './+types/news.$articleHandle';

const REDIRECT_TARGET = BLOG_CONFIGS.news.redirectTarget;

/**
 * Legacy /news/:articleHandle route - redirects to /general/:articleHandle with 301 status.
 * Preserves locale prefix and query parameters.
 */
export async function loader({request, params}: Route.LoaderArgs) {
  const {articleHandle} = params;

  if (!articleHandle) {
    throw new Response('Not found', {status: 404});
  }

  const location = buildLegacyBlogsRedirectLocation({
    request,
    targetSegments: [REDIRECT_TARGET, articleHandle],
    legacySegment: 'news',
  });

  throw redirect(location, {status: 301});
}

export default function NewsArticleRedirect() {
  return null;
}
