import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import type {Route} from './+types/blogs.$blogHandle._index';

// Redirect legacy /blogs/:handle URLs to the new top-level category paths.
export async function loader({context, params, request}: Route.LoaderArgs) {
  const {blogHandle} = params;

  if (!blogHandle) {
    throw new Response('Not found', {status: 404});
  }

  const {blog} = await context.storefront.query(BLOG_REDIRECT_QUERY, {
    variables: {blogHandle},
  });

  if (!blog?.handle) {
    throw new Response('Not found', {status: 404});
  }

  const location = buildLegacyBlogsRedirectLocation({
    request,
    targetSegments: [blog.handle],
  });

  throw redirect(location, {status: 301});
}

export default function BlogHandleRedirect() {
  return null;
}

const BLOG_REDIRECT_QUERY = `#graphql
  query BlogHandleRedirect(
    $blogHandle: String!
    $language: LanguageCode
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      handle
    }
  }
` as const;
