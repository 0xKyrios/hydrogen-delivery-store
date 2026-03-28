import {useNonce} from '@shopify/hydrogen';
import {useLoaderData} from 'react-router';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import type {Route} from './+types/happenings._index';
import {BlogCategoryPage} from '~/components/blog/BlogCategoryPage';
import {generateBlogCategoryMeta, loadBlogCategory} from '~/lib/blog';
import {BLOG_CONFIGS} from '~/lib/blog/constants';
import {SeoJsonLd} from '~/components/SeoJsonLd';
import {
  buildBreadcrumbListJsonLd,
  buildItemListJsonLd,
} from '~/lib/utils/seoJsonLd';

const BLOG_HANDLE = 'happenings' as const;

export const meta: Route.MetaFunction = ({data}) => {
  return generateBlogCategoryMeta(BLOG_HANDLE, {data});
};

export async function loader({context, request}: Route.LoaderArgs) {
  return loadBlogCategory(BLOG_HANDLE, {context, request});
}

export default function HappeningsCategory() {
  const nonce = useNonce();
  const config = BLOG_CONFIGS[BLOG_HANDLE];
  const {blog, baseUrl} = useLoaderData<typeof loader>();
  const categoryUrl = baseUrl ? `${baseUrl}${config.categoryPath}` : undefined;
  const breadcrumbJsonLd =
    baseUrl && categoryUrl
      ? buildBreadcrumbListJsonLd([
          {name: 'Home', url: baseUrl, position: 1},
          {name: blog.title, url: categoryUrl, position: 2},
        ])
      : undefined;
  const articles = blog.articles?.nodes ?? [];
  const itemListJsonLd =
    baseUrl && categoryUrl
      ? buildItemListJsonLd(
          articles.map((article: ArticleItemFragment, index: number) => ({
            name: article.title,
            url: `${categoryUrl}/${article.handle}`,
            position: index + 1,
          })),
        )
      : undefined;

  return (
    <>
      {breadcrumbJsonLd && <SeoJsonLd data={breadcrumbJsonLd} nonce={nonce} />}
      {itemListJsonLd && <SeoJsonLd data={itemListJsonLd} nonce={nonce} />}
      <BlogCategoryPage
        blogHandle={BLOG_HANDLE}
        categoryPath={config.categoryPath}
      />
    </>
  );
}
