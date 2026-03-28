import type {ReactNode} from 'react';
import {useMemo} from 'react';
import {ClientOnly} from '~/components/ClientOnly';
import {BlurFade} from '~/components/ui/blur-fade';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';
import type {MenuProduct} from '~/lib/types/product';
import {enrichProduct} from '~/lib/utils/product';
import {MenuProductCard} from '~/components/product-card/MenuProductCard';
import {SectionHeader} from './SectionHeader';
import {PAGE_CONTAINER_CLASSES} from '~/lib/constants/layout';
import {cn} from '~/lib/utils';

interface FeaturedProductsSectionProps {
  products: MenuProduct[];
  title?: string;
  eyebrow?: string;
  description?: ReactNode;
}

export function FeaturedProductsSection({
  products,
  title = 'Featured Products',
  eyebrow = 'Collection',
  description,
}: FeaturedProductsSectionProps) {
  const animPrefs = useAnimationPreferences();

  const enrichedProducts = useMemo(
    () => products.map(enrichProduct),
    [products],
  );

  // Don't render section if no products
  if (products.length === 0) return null;

  return (
    <section className="bg-background py-8 md:py-16">
      <div className={cn(PAGE_CONTAINER_CLASSES)}>
        {/* Header */}
        <SectionHeader
          title={title}
          eyebrow={eyebrow}
          description={description}
          className="mb-8"
        />

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {enrichedProducts.map((product, index) => {
            return (
              <ClientOnly
                key={product.id}
                fallback={
                  <MenuProductCard product={product} isFirstGroup={true} />
                }
              >
                <BlurFade
                  delay={index * (animPrefs.stagger.organic / 1000)}
                  duration={animPrefs.duration.warm / 1000}
                  direction="up"
                  inView
                  animationEnabled={animPrefs.animationsEnabled}
                >
                  <MenuProductCard product={product} isFirstGroup={true} />
                </BlurFade>
              </ClientOnly>
            );
          })}
        </div>
      </div>
    </section>
  );
}
