import {useState} from 'react';
import {Card, CardContent} from '~/components/ui/card';
import {Marquee} from '~/components/ui/marquee';
import {cn} from '~/lib/utils';
import type {MenuData} from './event-types';

interface EventMenuCarouselProps {
  data: MenuData;
}

export function EventMenuCarousel({data}: EventMenuCarouselProps) {
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  if (!data) {
    console.error('EventMenuCarousel: missing menu data');
    return (
      <section className="py-12">
        <p className="text-center text-foreground/60 py-12">
          Stay tuned for updates
        </p>
      </section>
    );
  }

  if (!data.items || data.items.length === 0) {
    return (
      <section className="py-12">
        <h2 className="text-3xl lg:text-4xl font-bold mb-8">{data.title}</h2>
        <p className="text-center text-foreground/60 py-12">
          Stay tuned for updates
        </p>
      </section>
    );
  }

  return (
    <section className="py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl lg:text-4xl font-bold">{data.title}</h2>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Menu marquee auto-scrolling; hover to pause.
      </div>

      <div className="relative">
        <Marquee
          pauseOnHover
          repeat={4}
          className={cn(
            '[--gap:1.5rem] [--duration:72s] px-1',
            'motion-reduce:[&_.animate-marquee]:[animation-play-state:paused] motion-reduce:[&_.animate-marquee-vertical]:[animation-play-state:paused]',
          )}
          aria-label={`${data.title} menu marquee`}
        >
          {data.items.map((item, index) => {
            const cardKeyParts = [
              item.name,
              item.price,
              item.image?.src,
              item.description,
            ].filter(Boolean);
            const cardKey = cardKeyParts.join('-');

            return (
              <Card
                key={cardKey}
                className={cn(
                  'group w-[190px] sm:w-[280px] md:w-[340px] flex-shrink-0 overflow-hidden',
                  'hover:shadow-lg transition-shadow duration-200 border border-border',
                )}
              >
                {item.image && (
                  <div className="aspect-[4/5] sm:aspect-[5/6] md:aspect-[4/5] overflow-hidden">
                    {!loadedImages[cardKey] && (
                      <div
                        className="h-full w-full animate-pulse bg-surface-100 bg-[var(--color-surface-100)]"
                        aria-hidden="true"
                      />
                    )}
                    <img
                      src={item.image.src}
                      alt={item.image.alt}
                      width={400}
                      height={400}
                      sizes="(max-width: 640px) 190px, (max-width: 1024px) 280px, 340px"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading={index < 3 ? 'eager' : 'lazy'}
                      onLoad={() =>
                        setLoadedImages((prev) => ({...prev, [cardKey]: true}))
                      }
                      onError={() =>
                        setLoadedImages((prev) => ({...prev, [cardKey]: true}))
                      }
                    />
                  </div>
                )}

                <CardContent className="p-2 sm:p-3 md:p-4 space-y-0.5 sm:space-y-1.5 md:space-y-2">
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold leading-snug line-clamp-2">
                    {item.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-foreground/70 leading-snug line-clamp-2">
                    {item.description}
                  </p>

                  {item.price && (
                    <p className="pt-1 font-semibold text-accent sm:pt-1.5">
                      {item.price}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Marquee>

        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
