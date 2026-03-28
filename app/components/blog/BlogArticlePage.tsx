import {Link, useLoaderData} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {Badge} from '~/components/ui/badge';
import {Separator} from '~/components/ui/separator';
import {PAGE_CONTAINER_CLASSES} from '~/lib/constants/layout';
import {cn} from '~/lib/utils';
import {formatArticleDate} from '~/lib/blog/utils';
import {normalizeContentHtml} from '~/lib/blog/html';
import type {ArticleMetafields} from '~/lib/blog/metafields';

interface BlogArticlePageLoaderData {
  article: {
    title: string;
    image?: Parameters<typeof Image>[0]['data'] | null;
    contentHtml?: string | null;
    publishedAt?: string | null;
  };
  articleMetafields: ArticleMetafields;
}

interface BlogArticlePageProps {
  categoryPath: string;
}

const META_BADGE_CLASSES =
  'text-[11px] px-2 py-1 bg-muted/60 text-muted-foreground hover:bg-muted/60 hover:text-muted-foreground';

export function BlogArticlePage({categoryPath}: BlogArticlePageProps) {
  const {article, articleMetafields} =
    useLoaderData<BlogArticlePageLoaderData>();
  const {title, image, contentHtml} = article;

  const publishedDate = formatArticleDate(article.publishedAt);
  const safeContentHtml = normalizeContentHtml(contentHtml || '');

  return (
    <article
      className={cn(PAGE_CONTAINER_CLASSES, 'pt-2 pb-10 md:pt-3 md:pb-12')}
    >
      <header className="mx-auto mb-8 flex max-w-3xl flex-col items-center text-center">
        {articleMetafields.subtitle && (
          <p className="m-0 mb-2 text-[11px] uppercase tracking-[0.24em] text-foreground/60">
            {articleMetafields.subtitle}
          </p>
        )}

        <h1 className="m-0 text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl lg:text-5xl">
          {title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {publishedDate && (
            <Badge variant="secondary" className={META_BADGE_CLASSES}>
              <time dateTime={article.publishedAt || undefined}>
                {publishedDate}
              </time>
            </Badge>
          )}

          {articleMetafields.readingTimeMinutes && (
            <Badge variant="secondary" className={META_BADGE_CLASSES}>
              {articleMetafields.readingTimeMinutes} min read
            </Badge>
          )}
        </div>

        <Separator className="mt-6 max-w-xl" />
      </header>

      {image && (
        <div className="mb-10 rounded-lg overflow-hidden">
          <Image
            data={image}
            sizes="(min-width: 1024px) 896px, 90vw"
            loading="eager"
            className="w-full h-auto"
          />
          {(articleMetafields.heroImageCaption || image.altText) && (
            <p className="text-xs text-muted-foreground mt-2 text-center italic">
              {articleMetafields.heroImageCaption || image.altText}
            </p>
          )}
        </div>
      )}

      <div
        dangerouslySetInnerHTML={{__html: safeContentHtml}}
        className="blog-article"
      />

      <footer className="mt-12 pt-8 border-t">
        <div className="flex items-center justify-between">
          <Link
            to={categoryPath}
            className="inline-flex items-center text-foreground font-medium hover:underline"
          >
            ← Back to all articles
          </Link>
        </div>
      </footer>
    </article>
  );
}
