import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {formatArticleDate} from '~/lib/blog/utils';
import {cn} from '~/lib/utils';

interface FeaturedArticleCardProps {
  article: ArticleItemFragment;
  categoryPath: string;
  loading?: HTMLImageElement['loading'];
  className?: string;
}

export function FeaturedArticleCard({
  article,
  categoryPath,
  loading = 'eager',
  className,
}: FeaturedArticleCardProps) {
  const publishedAt = formatArticleDate(article.publishedAt);
  const hasImage = Boolean(article.image);

  return (
    <Link
      to={`${categoryPath}/${article.handle}`}
      className={cn('group block h-full hover:no-underline', className)}
      prefetch="intent"
    >
      <article
        className={cn(
          'flex h-full flex-col gap-3 md:gap-6 lg:flex-row lg:items-center lg:gap-10',
          !hasImage &&
            'mx-auto max-w-4xl rounded-3xl bg-card p-6 shadow-sm md:p-8 lg:p-9',
        )}
      >
        {hasImage && (
          <div className="relative w-full flex-1 overflow-hidden rounded-3xl shadow-sm bg-surface-100">
            <div className="aspect-4/3">
              <Image
                alt={article.image?.altText || article.title}
                data={article.image!}
                loading={loading}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
              />
            </div>
          </div>
        )}

        <div
          className={cn(
            'flex flex-1 flex-col justify-center space-y-1.5 text-foreground md:space-y-3',
            !hasImage && 'w-full max-w-2xl',
          )}
        >
          {publishedAt && (
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              {publishedAt}
            </p>
          )}

          <h2 className="text-xl md:text-2xl font-bold leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary">
            {article.title}
          </h2>

          {article.excerpt && (
            <p
              className={cn(
                'leading-relaxed text-muted-foreground',
                hasImage
                  ? 'text-sm md:text-base line-clamp-4 md:line-clamp-5'
                  : 'text-base md:text-lg line-clamp-3 md:line-clamp-4',
              )}
            >
              {article.excerpt}
            </p>
          )}

          <span className="inline-flex items-center gap-1 pt-1 text-sm md:text-base font-semibold text-primary transition group-hover:text-primary/80">
            Read Full Story{' '}
            <span className="transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </span>
        </div>
      </article>
    </Link>
  );
}
