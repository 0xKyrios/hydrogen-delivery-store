import {useNonce} from '@shopify/hydrogen';
import {useLoaderData} from 'react-router';
import type {Route} from './+types/faq.$articleHandle';
import {BlogArticlePage} from '~/components/blog/BlogArticlePage';
import {generateBlogArticleMeta, loadBlogArticle} from '~/lib/blog';
import {BLOG_CONFIGS} from '~/lib/blog/constants';
import blogArticleStyles from '~/styles/blog-article.css?url';
import {SeoJsonLd} from '~/components/SeoJsonLd';
import {
  buildBreadcrumbListJsonLd,
  buildFAQPageJsonLd,
  getStandardArticleJsonLd,
} from '~/lib/utils/seoJsonLd';

const BLOG_HANDLE = 'faq' as const;

export const meta: Route.MetaFunction = ({data}) => {
  return generateBlogArticleMeta(BLOG_HANDLE, {data});
};

export const links: Route.LinksFunction = () => {
  return [{rel: 'stylesheet', href: blogArticleStyles}];
};

export async function loader({context, request, params}: Route.LoaderArgs) {
  return loadBlogArticle(BLOG_HANDLE, {
    context,
    request,
    params: {blogHandle: BLOG_HANDLE, articleHandle: params.articleHandle},
  });
}

export default function FaqArticle() {
  const nonce = useNonce();
  const config = BLOG_CONFIGS[BLOG_HANDLE];
  const {article, baseUrl, canonicalUrl} = useLoaderData<typeof loader>();
  const categoryUrl = baseUrl ? `${baseUrl}${config.categoryPath}` : undefined;
  const categoryName = config.fallbackTitle.split(' | ')[0];
  const breadcrumbJsonLd =
    baseUrl && categoryUrl && canonicalUrl
      ? buildBreadcrumbListJsonLd([
          {name: 'Home', url: baseUrl, position: 1},
          {name: categoryName, url: categoryUrl, position: 2},
          {name: article.title, url: canonicalUrl, position: 3},
        ])
      : undefined;
  const articleJsonLd =
    canonicalUrl && getStandardArticleJsonLd(article, canonicalUrl);
  const faqJsonLd = buildFAQPageJsonLd([
    {
      question: article.title,
      answer: article.excerpt || article.seo?.description || '',
    },
  ]);
  return (
    <>
      {breadcrumbJsonLd && <SeoJsonLd data={breadcrumbJsonLd} nonce={nonce} />}
      {articleJsonLd && <SeoJsonLd data={articleJsonLd} nonce={nonce} />}
      {faqJsonLd && <SeoJsonLd data={faqJsonLd} nonce={nonce} />}
      <BlogArticlePage categoryPath={config.categoryPath} />
    </>
  );
}
