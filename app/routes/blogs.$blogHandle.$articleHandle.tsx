import {redirect} from 'react-router';
import {buildLegacyBlogsRedirectLocation} from '~/lib/blog/redirects';
import type {Route} from './+types/blogs.$blogHandle.$articleHandle';

// Redirect legacy article URLs to the new top-level paths while preserving canonical handles.
export async function loader({context, params, request}: Route.LoaderArgs) {
  const {blogHandle, articleHandle} = params;

  if (!blogHandle || !articleHandle) {
    throw new Response('Not found', {status: 404});
  }

  const {blog} = await context.storefront.query(ARTICLE_REDIRECT_QUERY, {
    variables: {blogHandle, articleHandle},
  });

  if (!blog?.articleByHandle || !blog.handle) {
    throw new Response('Not found', {status: 404});
  }

  const canonicalBlogHandle = blog.handle;
  const canonicalArticleHandle = blog.articleByHandle.handle || articleHandle;

  const location = buildLegacyBlogsRedirectLocation({
    request,
    targetSegments: [canonicalBlogHandle, canonicalArticleHandle],
  });

  throw redirect(location, {status: 301});
}

export default function ArticleRedirect() {
  return null;
}

const ARTICLE_REDIRECT_QUERY = `#graphql
  query ArticleRedirect(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
      }
    }
  }
` as const;
