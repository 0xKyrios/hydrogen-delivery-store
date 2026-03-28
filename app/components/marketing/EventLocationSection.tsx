import {useState} from 'react';
import {Card, CardContent} from '~/components/ui/card';
import type {LocationData, TransportOption} from './event-types';

interface EventLocationSectionProps {
  data?: LocationData;
}

function TransportCards({options}: {options: TransportOption[]}) {
  return (
    <>
      {options.map((option) => (
        <Card key={option.mode} className="border border-border">
          <CardContent className="p-4 lg:p-6 space-y-2">
            <h4 className="font-semibold text-accent">{option.mode}</h4>
            <p className="text-sm text-foreground/70 leading-relaxed">
              {option.details}
            </p>
          </CardContent>
        </Card>
      ))}
    </>
  );
}

export function EventLocationSection({data}: EventLocationSectionProps) {
  const [transportOpen, setTransportOpen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  if (!data) {
    console.error('EventLocationSection: missing location data');
    return (
      <section className="py-12 space-y-4" aria-live="polite">
        <h2 className="text-3xl lg:text-4xl font-bold">Location</h2>
        <p className="text-foreground/70">Details coming soon.</p>
      </section>
    );
  }

  return (
    <section className="py-12 space-y-8">
      <div>
        <h2 className="text-3xl lg:text-4xl font-bold mb-2">Location</h2>
        <p className="text-lg text-foreground/70">{data.address}</p>
      </div>

      {data.transportOptions && data.transportOptions.length > 0 && (
        <div>
          {/* Mobile: Collapsible */}
          <div className="lg:hidden">
            <button
              onClick={() => setTransportOpen(!transportOpen)}
              className="flex items-center gap-2 text-xl font-semibold mb-4 hover:text-accent transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 rounded"
              aria-expanded={transportOpen}
              aria-controls="transport-options"
            >
              <span>How to Get There</span>
              <span className="text-sm">{transportOpen ? '▲' : '▼'}</span>
            </button>
            {transportOpen && (
              <div
                id="transport-options"
                role="region"
                aria-label="Transport options"
                className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                <TransportCards options={data.transportOptions} />
              </div>
            )}
          </div>

          {/* Desktop: Always visible */}
          <div className="hidden lg:block">
            <h3 className="text-xl font-semibold mb-4">How to Get There</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <TransportCards options={data.transportOptions} />
            </div>
          </div>
        </div>
      )}

      {data.mapImage && (
        <div className="pt-4 hidden lg:block">
          {!mapLoaded && (
            <div
              className="aspect-video w-full animate-pulse rounded-2xl bg-surface-100 bg-[var(--color-surface-100)] shadow-inner"
              aria-hidden="true"
            />
          )}
          <img
            src={data.mapImage.src}
            alt={data.mapImage.alt}
            width={1200}
            height={600}
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="w-full aspect-video object-cover rounded-2xl shadow-lg"
            loading="lazy"
            onLoad={() => setMapLoaded(true)}
            onError={() => setMapLoaded(true)}
          />
        </div>
      )}

      {data.cta && (
        <div className="pt-4 text-center">
          <a
            href={data.cta.href}
            className="inline-flex items-center justify-center rounded-md bg-accent text-accent-foreground px-8 py-3 text-base font-medium hover:bg-accent/90 transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-foreground focus-visible:ring-offset-2"
          >
            {data.cta.text}
          </a>
        </div>
      )}
    </section>
  );
}
