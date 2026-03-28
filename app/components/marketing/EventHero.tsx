import {useState} from 'react';
import {Badge} from '~/components/ui/badge';
import {cn} from '~/lib/utils';
import type {HeroData} from './event-types';

// Simple hash function for creating stable keys from strings
function simpleHash(str: string): string {
  return str.replace(/\s+/g, '-').toLowerCase().substring(0, 20);
}

interface EventHeroProps {
  data: HeroData;
  status?: 'past' | 'upcoming' | 'active';
}

export function EventHero({data, status = 'past'}: EventHeroProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const showCTA = status === 'active' || status === 'upcoming';

  const dateDetails = data.date ? data.date.split('•').map(d => d.trim()) : [];
  const [mainDate, ...additionalDetails] = dateDetails;

  return (
    <section className="pt-0 pb-12 lg:pb-16">
      <div
        className={cn(
          'flex flex-col-reverse gap-8 items-start',
          'lg:flex-row lg:gap-12 lg:items-center',
        )}
      >
        {/* Content Column */}
        <div className="flex-1 space-y-6">
          <Badge
            variant="default"
            className="bg-accent/10 text-accent hover:bg-accent/20 text-sm px-4 py-2"
          >
            {data.badge}
          </Badge>

          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
              {data.title}
            </h1>

            <p className="text-lg lg:text-xl text-foreground/80 leading-relaxed">
              {data.description}
            </p>

            {data.date && (
              <div className="pt-2">
                {/* Mobile: Collapsible */}
                <div className="lg:hidden">
                  <button
                    onClick={() => setDetailsOpen(!detailsOpen)}
                    className="flex items-center gap-2 text-base text-foreground/85 uppercase tracking-wide hover:text-foreground transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded"
                    aria-expanded={detailsOpen}
                    aria-controls="event-details"
                  >
                    <span>{mainDate}</span>
                    <span className="text-xs">{detailsOpen ? '▲' : '▼'}</span>
                  </button>
                  {detailsOpen && (
                    <div
                      id="event-details"
                      role="region"
                      aria-label="Event details"
                      className="mt-2 text-base text-foreground/85 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200"
                    >
                      {additionalDetails.map((detail) => (
                        <p key={`detail-${simpleHash(detail)}`}>{detail}</p>
                      ))}
                    </div>
                  )}
                </div>
                {/* Desktop: Always visible - Stacked layout */}
                <div className="hidden lg:block text-base text-foreground/85 uppercase tracking-wide space-y-1">
                  {dateDetails.map((detail) => (
                    <p key={`date-detail-${simpleHash(detail)}`} className="leading-relaxed">
                      {detail}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {showCTA && data.cta && (
            <div className="pt-4">
              <a
                href={data.cta.href}
                className="inline-flex items-center justify-center rounded-md bg-accent text-accent-foreground px-8 py-3 text-base font-medium hover:bg-accent/90 transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-foreground focus-visible:ring-offset-2"
              >
                {data.cta.text}
              </a>
            </div>
          )}
        </div>

        {/* Image Column */}
        {data.image && (
          <div className="flex-1 w-full lg:w-auto">
            <img
              src={data.image.src}
              alt={data.image.alt}
              width={800}
              height={600}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="w-full aspect-square lg:aspect-video object-cover rounded-2xl lg:rounded-3xl shadow-xl"
              loading="eager"
            />
          </div>
        )}
      </div>
    </section>
  );
}
