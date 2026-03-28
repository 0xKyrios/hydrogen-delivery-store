import {useLoaderData, useLocation} from 'react-router';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {MarketingHero} from '~/components/marketing/MarketingHero';
import type {ArticleItemFragment} from 'storefrontapi.generated';
import {ArticleCard} from '~/components/blog/ArticleCard';
import {FeaturedArticleCard} from '~/components/blog/FeaturedArticleCard';
import {BlurFade} from '~/components/ui/blur-fade';
import {ClientOnly} from '~/components/ClientOnly';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';
import type {ActiveBlogHandle} from '~/lib/blog/constants';
import {BLOG_CONFIGS} from '~/lib/blog/constants';
import {PAGE_CONTAINER_CLASSES} from '~/lib/constants/layout';

interface BlogCategoryPageProps {
  blogHandle: ActiveBlogHandle;
  categoryPath: string;
}

/**
 * Blog category listing page with editorial hierarchy.
 * Featured article at top, grid of remaining articles below.
 */
export function BlogCategoryPage({
  blogHandle,
  categoryPath,
}: BlogCategoryPageProps) {
  const {blog} = useLoaderData();
  const location = useLocation();
  const {articles} = blog;
  const animPrefs = useAnimationPreferences();

  const {hero: heroConfig} = BLOG_CONFIGS[blogHandle];

  const allArticles = articles?.nodes ?? [];
  const searchParams = new URLSearchParams(location.search);
  const isPaginatedView = ['cursor', 'direction', 'page'].some((key) =>
    searchParams.has(key),
  );
  const [firstArticle, ...otherArticles] = allArticles;
  const featuredArticle = isPaginatedView ? undefined : firstArticle;
  const gridArticles = isPaginatedView ? allArticles : otherArticles;

  const heroDescription = blog.seo?.description || heroConfig.description;
  const heroTitle = heroConfig.title || blog.title;

  const staggerDelay = animPrefs.stagger.organic / 1000;
  const gentleDuration = animPrefs.duration.gentle / 1000;
  const warmDuration = animPrefs.duration.warm / 1000;

  return (
    <div className={`${PAGE_CONTAINER_CLASSES} pb-16`}>
      <MarketingHero
        subtitle={heroConfig.eyebrow}
        title={heroTitle}
        description={heroDescription}
      />

      {featuredArticle && (
        <section className="mb-4 md:mb-6 lg:mb-8">
          <ClientOnly
            fallback={
              <FeaturedArticleCard
                article={featuredArticle}
                categoryPath={categoryPath}
                loading="eager"
              />
            }
          >
            <BlurFade
              delay={staggerDelay}
              duration={gentleDuration}
              direction="up"
              inView
              animationEnabled={animPrefs.animationsEnabled}
            >
              <FeaturedArticleCard
                article={featuredArticle}
                categoryPath={categoryPath}
                loading="eager"
              />
            </BlurFade>
          </ClientOnly>
        </section>
      )}

      {gridArticles.length > 0 && (
        <section>
          <PaginatedResourceSection<ArticleItemFragment>
            connection={{
              nodes: gridArticles,
              pageInfo: articles.pageInfo,
            }}
            resourcesClassName="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
          >
            {({node: article, index}) => {
              const imageLoading = index < 2 ? 'eager' : 'lazy';
              return (
                <ClientOnly
                  key={article.id}
                  fallback={
                    <ArticleCard
                      article={article}
                      categoryPath={categoryPath}
                      loading={imageLoading}
                    />
                  }
                >
                  <BlurFade
                    delay={(index + 1) * staggerDelay}
                    duration={warmDuration}
                    direction="up"
                    inView
                    animationEnabled={animPrefs.animationsEnabled}
                  >
                    <ArticleCard
                      article={article}
                      categoryPath={categoryPath}
                      loading={imageLoading}
                    />
                  </BlurFade>
                </ClientOnly>
              );
            }}
          </PaginatedResourceSection>
        </section>
      )}

      {allArticles.length === 0 && (
        <section className="rounded-3xl border border-border/60 bg-card/80 px-6 py-10 text-center text-muted-foreground shadow-sm md:px-10">
          <p className="text-base leading-relaxed md:text-lg">
            {heroConfig.emptyState}
          </p>
        </section>
      )}
    </div>
  );
}
