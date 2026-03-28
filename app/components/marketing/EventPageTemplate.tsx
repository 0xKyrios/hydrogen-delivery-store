import {Component, type ErrorInfo, type ReactNode} from 'react';
import {MarketingLayout} from '~/components/PageLayout';
import {MarketingPageWrapper} from './MarketingPageWrapper';
import {EventHero} from './EventHero';
import {EventContentSection} from './EventContentSection';
import {EventMenuCarousel} from './EventMenuCarousel';
import {EventLocationSection} from './EventLocationSection';
import type {EventPageTemplateProps} from './event-types';

class EventErrorBoundary extends Component<
  {children: ReactNode},
  {hasError: boolean}
> {
  constructor(props: {children: ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): {hasError: boolean} {
    return {hasError: true};
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Event component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <MarketingPageWrapper className="flex items-center justify-center">
          <div className="mx-auto max-w-2xl px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Something went wrong</h2>
            <p className="text-foreground/70 mb-6">
              We&apos;re having trouble displaying this event. Please try
              refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-md bg-accent text-accent-foreground px-8 py-3 text-base font-medium hover:bg-accent/90 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </MarketingPageWrapper>
      );
    }

    return this.props.children;
  }
}

export function EventPageTemplate({
  data,
  renderHero,
  renderDetails,
  renderMenu,
  renderLocation,
}: EventPageTemplateProps) {
  return (
    <MarketingLayout>
      <EventErrorBoundary>
        <MarketingPageWrapper>
          <div className="mx-auto max-w-7xl px-6">
          {/* Hero Section - Always required */}
          {renderHero ? (
            renderHero(data.hero)
          ) : (
            <EventHero data={data.hero} status={data.status} />
          )}

          <div className="space-y-3 lg:space-y-4 pb-4 lg:pb-6">
            {/* Details/Content Sections - Optional */}
            {data.details &&
              data.details.length > 0 &&
              (renderDetails ? (
                renderDetails(data.details)
              ) : (
                <EventContentSection sections={data.details} />
              ))}

            {/* Menu Section - Optional */}
            {data.menu &&
              (renderMenu ? (
                renderMenu(data.menu)
              ) : (
                <EventMenuCarousel data={data.menu} />
              ))}

            {/* Location Section - Optional */}
            {data.location &&
              (renderLocation ? (
                renderLocation(data.location)
              ) : (
                <EventLocationSection data={data.location} />
              ))}
          </div>
        </div>
        </MarketingPageWrapper>
      </EventErrorBoundary>
    </MarketingLayout>
  );
}
