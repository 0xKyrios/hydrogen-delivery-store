import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {Card, CardContent, CardFooter} from '~/components/ui/card';
import {Badge} from '~/components/ui/badge';
import {formatArticleDate} from '~/lib/blog/utils';
import {cn} from '~/lib/utils';

interface ArticleCardProps {
  article: ArticleItemFragment;
  categoryPath: string;
  loading?: HTMLImageElement['loading'];
  className?: string;
  showTags?: boolean;
}

export function ArticleCard({
  article,
  categoryPath,
  loading,
  className,
  showTags = false,
}: ArticleCardProps) {
  const publishedAt = formatArticleDate(article.publishedAt);
  const displayTags = article.tags?.filter(Boolean).slice(0, 2) ?? [];
  const hasImage = Boolean(article.image);

  return (
    <Link
      to={`${categoryPath}/${article.handle}`}
      className={cn('group h-full block hover:no-underline', className)}
      prefetch="intent"
    >
      <Card
        className={cn(
          'h-full overflow-hidden border-transparent transition-all duration-300 hover:-translate-y-1 hover:shadow-md',
          !hasImage && 'bg-gradient-to-br from-muted/40 to-muted/20',
        )}
      >
        {hasImage ? (
          <div className="relative aspect-4/3 overflow-hidden">
            <Image
              alt={article.image?.altText || article.title}
              data={article.image!}
              loading={loading}
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>
        ) : (
          <div className="relative pt-8 px-6">
            <div className="absolute top-4 left-6 w-8 h-0.5 bg-primary/60" />
            <div className="absolute top-4 right-6 w-2 h-2 rounded-full border border-primary/40" />
          </div>
        )}
        <CardContent
          className={cn('flex-1 space-y-3', hasImage ? 'pt-5' : 'pt-2')}
        >
          {publishedAt && (
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {publishedAt}
            </p>
          )}
          <h3
            className={cn(
              'line-clamp-2 font-semibold leading-snug text-foreground transition-colors group-hover:text-primary',
              hasImage
                ? 'text-lg md:text-xl'
                : 'text-xl md:text-2xl tracking-tight',
            )}
          >
            {article.title}
          </h3>
          {article.excerpt && (
            <p
              className={cn(
                'text-muted-foreground line-clamp-2 leading-relaxed',
                hasImage ? 'text-sm' : 'text-sm md:text-base',
              )}
            >
              {article.excerpt}
            </p>
          )}
          {showTags && displayTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {displayTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-4 text-muted-foreground"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-0">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors group-hover:text-primary/80">
            Read More{' '}
            <span className="transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
