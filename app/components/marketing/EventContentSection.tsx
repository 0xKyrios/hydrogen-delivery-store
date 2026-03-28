import {Card, CardContent} from '~/components/ui/card';
import {cn} from '~/lib/utils';
import type {ContentData} from './event-types';

interface EventContentSectionProps {
  sections: ContentData[];
}

export function EventContentSection({sections}: EventContentSectionProps) {
  if (!sections || sections.length === 0) {
    console.error('EventContentSection: sections are missing');
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="text-foreground/70">Event details are coming soon.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 lg:space-y-16">
      {sections.map((section, index) => {
        const imageOnRight =
          section.imagePosition === 'right'
            ? true
            : section.imagePosition === 'left'
              ? false
              : index % 2 === 0;

        return (
          <Card
            key={section.title}
            className={cn(
              'group relative overflow-hidden transition-colors border border-border',
              'lg:bg-background/50 lg:hover:bg-background',
              'bg-transparent',
            )}
          >
            <CardContent className="p-4 lg:p-12">
              <div
                className={cn(
                  'flex flex-col gap-8 items-center',
                  'lg:flex-row lg:gap-12',
                  !imageOnRight && 'lg:flex-row-reverse',
                )}
              >
                {/* Content Column */}
                <div className="flex-1 space-y-4">
                  <h2 className="text-3xl lg:text-4xl font-bold">
                    {section.title}
                  </h2>

                  <div className="text-base lg:text-lg text-foreground/80 leading-relaxed">
                    {typeof section.content === 'string' ? (
                      <p>{section.content}</p>
                    ) : (
                      section.content
                    )}
                  </div>
                </div>

                {/* Image Column */}
                {section.image && (
                  <div className="flex-1">
                    <img
                      src={section.image.src}
                      alt={section.image.alt}
                      width={800}
                      height={600}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="w-full aspect-4/3 object-cover rounded-2xl lg:rounded-3xl shadow-xl motion-safe:hover:scale-[1.02] transition-transform duration-300"
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
