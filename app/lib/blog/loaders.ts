import {getPaginationVariables} from '@shopify/hydrogen';
import type {BlogCategoryQuery} from 'storefrontapi.generated';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {
  type ActiveBlogHandle,
  type BlogHandle,
  DEFAULT_PAGE_SIZE,
} from './constants';
import {parseArticleMetafields} from './metafields';
import {sanitizeRequest} from './utils';
import {getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';

type LocalizedResource = {
  handle: string;
  data: {handle: string};
};

function validateBlog({
  blog,
  request,
  expectedHandle,
  redirectTargets,
}: {
  blog: BlogCategoryQuery['blog'];
  request: Request;
  expectedHandle: BlogHandle;
  redirectTargets: LocalizedResource[];
}): NonNullable<BlogCategoryQuery['blog']> {
  if (!blog || blog.handle !== expectedHandle) {
    throw new Response(null, {status: 404});
  }
  redirectIfHandleIsLocalized(request, ...redirectTargets);
  return blog;
}

export const BLOG_CATEGORY_QUERY = `#graphql
  query BlogCategory(
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      title
      handle
      seo {
        title
        description
      }
      articles(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: PUBLISHED_AT,
        reverse: true
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
  fragment ArticleItem on Article {
    excerpt(truncateAt: 160)
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    title
    blog {
      handle
    }
    authorV2 {
      name
    }
    tags
  }
` as const;

export const BLOG_ARTICLE_QUERY = `#graphql
  query BlogArticle(
    $articleHandle: String!
    $blogHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(language: $language, country: $country) {
    blog(handle: $blogHandle) {
      handle
      articleByHandle(handle: $articleHandle) {
        handle
        title
        contentHtml
        excerpt(truncateAt: 155)
        excerptHtml
        publishedAt
        image {
          id
          altText
          url
          width
          height
        }
        seo {
          description
          title
        }
        blog {
          handle
        }
        authorV2 {
          name
          firstName
          lastName
        }
        tags
        onlineStoreUrl
        metafields(
          identifiers: [
            {namespace: "custom", key: "subtitle"}
            {namespace: "custom", key: "hero_image_caption"}
            {namespace: "article", key: "author_bio"}
            {namespace: "article", key: "reading_time_minutes"}
          ]
        ) {
          namespace
          key
          value
          type
        }
      }
    }
  }
` as const;

export async function loadBlogCategory(
  blogHandle: ActiveBlogHandle,
  {context, request}: {context: any; request: Request},
  pageSize = DEFAULT_PAGE_SIZE,
) {
  const canonicalUrl = getCanonicalUrl(request);
  const baseUrl = getBaseUrl(request);
  const sanitizedRequest = sanitizeRequest(request);
  const paginationVariables = getPaginationVariables(sanitizedRequest, {
    pageBy: pageSize,
  });

  const {blog} = await context.storefront.query(BLOG_CATEGORY_QUERY, {
    variables: {
      blogHandle,
      ...paginationVariables,
    },
  });

  const validatedBlog = validateBlog({
    blog,
    request,
    expectedHandle: blogHandle,
    redirectTargets: [{handle: blogHandle, data: {handle: blogHandle}}],
  });

  return {blog: validatedBlog, canonicalUrl, baseUrl};
}

export async function loadBlogArticle(
  blogHandle: BlogHandle,
  {
    context,
    request,
    params,
  }: {
    context: any;
    request: Request;
    params: {blogHandle: string; articleHandle: string};
  },
) {
  const canonicalUrl = getCanonicalUrl(request);
  const baseUrl = getBaseUrl(request);
  const {articleHandle} = params;

  if (!articleHandle) {
    throw new Response('Not found', {status: 404});
  }

  const {blog} = await context.storefront.query(BLOG_ARTICLE_QUERY, {
    variables: {blogHandle, articleHandle},
  });

  const article = blog?.articleByHandle;

  if (!article) {
    throw new Response(null, {status: 404});
  }

  validateBlog({
    blog,
    request,
    expectedHandle: blogHandle,
    redirectTargets: [
      {handle: articleHandle, data: article},
      {handle: blogHandle, data: blog},
    ],
  });

  if (article.blog?.handle && article.blog.handle !== blogHandle) {
    throw new Response(null, {status: 404});
  }

  const articleMetafields = parseArticleMetafields(article);

  return {article, articleMetafields, canonicalUrl, baseUrl};
}

export type BlogCategoryLoaderData = Awaited<
  ReturnType<typeof loadBlogCategory>
>;
export type BlogArticleLoaderData = Awaited<ReturnType<typeof loadBlogArticle>>;
