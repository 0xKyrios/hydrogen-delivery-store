import type {MetaDescriptor} from 'react-router';
import {createPageMeta} from '~/lib/utils/meta';
import {
  BLOG_CONFIGS,
  type ActiveBlogHandle,
  type BlogHandle,
} from './constants';
import type {BlogArticleLoaderData, BlogCategoryLoaderData} from './loaders';
import {SITE} from '~/lib/config/site';

/**
 * Generate meta tags for blog category pages
 */
export function generateBlogCategoryMeta(
  blogHandle: ActiveBlogHandle,
  {data}: {data?: BlogCategoryLoaderData | null},
): MetaDescriptor[] {
  const config = BLOG_CONFIGS[blogHandle];
  const baseUrl = data?.baseUrl;
  const canonicalUrl = data?.canonicalUrl;
  const socialImage = baseUrl ? `${baseUrl}${SITE.logos.primary}` : undefined;

  if (!data?.blog) {
    return createPageMeta(config.fallbackTitle, config.fallbackDescription, {
      canonicalUrl,
      openGraph: {
        title: config.fallbackTitle,
        description: config.fallbackDescription,
        image: socialImage,
        url: canonicalUrl,
        type: 'website',
      },
      twitter: {
        title: config.fallbackTitle,
        description: config.fallbackDescription,
        image: socialImage,
      },
    });
  }

  const {blog} = data;
  const title = blog.seo?.title || `${blog.title} | ${SITE.name}`;
  const description =
    blog.seo?.description ||
    `Explore ${blog.title.toLowerCase()} articles, guides, and insights from our collection.`;

  return createPageMeta(title, description, {
    canonicalUrl,
    openGraph: {
      title,
      description,
      image: socialImage,
      url: canonicalUrl,
      type: 'website',
    },
    twitter: {
      title,
      description,
      image: socialImage,
    },
  });
}

/**
 * Generate meta tags for individual blog article pages
 */
export function generateBlogArticleMeta(
  _blogHandle: BlogHandle,
  {data}: {data?: BlogArticleLoaderData | null},
): MetaDescriptor[] {
  if (!data?.article) {
    return [{title: `Article | ${SITE.name}`}];
  }

  const {article, canonicalUrl, baseUrl} = data;
  const title = article.seo?.title || `${article.title} | ${SITE.name}`;
  const description = article.seo?.description || article.excerpt || '';
  const imageUrl =
    article.image?.url ||
    (baseUrl ? `${baseUrl}${SITE.logos.primary}` : undefined);

  return createPageMeta(title, description, {
    canonicalUrl,
    openGraph: {
      title: article.title,
      description,
      image: imageUrl,
      url: canonicalUrl,
      type: 'article',
    },
    twitter: {
      title: article.title,
      description,
      image: imageUrl,
    },
  }).concat(
    article.publishedAt
      ? [
          {
            property: 'article:published_time',
            content: article.publishedAt,
          },
        ]
      : [],
  );
}
