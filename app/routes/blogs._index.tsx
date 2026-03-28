import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import type {Route} from './+types/blogs._index';

/**
 * Legacy /blogs index - redirects to first available blog or /general fallback.
 */
export async function loader({context, request}: Route.LoaderArgs) {
  const {blogs} = await context.storefront.query(BLOGS_QUERY, {
    variables: {first: 1},
  });

  const canonicalHandle = blogs?.nodes?.[0]?.handle || 'general';

  throw redirect(
    buildLegacyBlogsRedirectLocation({
      request,
      targetSegments: [canonicalHandle],
    }),
    {status: 301},
  );
}

export default function BlogsIndexRedirect() {
  return null;
}

const BLOGS_QUERY = `#graphql
  query BlogHandlesForRedirect(
    $language: LanguageCode
    $first: Int = 1
  ) @inContext(language: $language) {
    blogs(first: $first) {
      nodes {
        handle
      }
    }
  }
` as const;
