import type {Route} from './+types/about';
import {MarketingLayout} from '~/components/PageLayout';
import {MarketingHero, MarketingPageWrapper} from '~/components/marketing';
import {Badge} from '~/components/ui/badge';
import {Card, CardContent} from '~/components/ui/card';
import {cn} from '~/lib/utils';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {SITE} from '~/lib/config/site';

const PLACEHOLDER_IMAGE = '/images/placeholder.svg';

const ABOUT_SECTIONS = [
  {
    id: 'heritage',
    number: '01',
    title: 'Our Story',
    subtitle: 'How It All Started',
    paragraphs: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.',
    ],
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Our company heritage and founding story',
    },
  },
  {
    id: 'values',
    number: '02',
    title: 'Our Values',
    subtitle: 'What We Stand For',
    paragraphs: [
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto.',
      'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.',
    ],
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Our team and values in action',
    },
  },
  {
    id: 'mission',
    number: '03',
    title: 'Our Mission',
    subtitle: 'Looking Forward',
    paragraphs: [
      'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi.',
      'Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est.',
    ],
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Our vision for the future',
    },
  },
];

export const meta: Route.MetaFunction = ({data}) => {
  const title = 'About Us';
  const description = 'Learn more about our story, values, and mission.';
  const canonicalUrl = data?.canonicalUrl;
  const baseUrl = data?.baseUrl;
  const socialImage = baseUrl ? `${baseUrl}${SITE.logos.primary}` : undefined;

  return createPageMeta(title, description, {
    canonicalUrl,
    openGraph: {
      title,
      description,
      image: socialImage,
      url: canonicalUrl,
      type: 'website',
    },
    twitter: {
      title,
      description,
      image: socialImage,
    },
  });
};

export async function loader({request}: Route.LoaderArgs) {
  return {
    canonicalUrl: getCanonicalUrl(request),
    baseUrl: getBaseUrl(request),
  };
}

export default function AboutUs() {
  return (
    <MarketingLayout>
      <MarketingPageWrapper>
        <div className="mx-auto max-w-7xl px-6">
          <MarketingHero
            subtitle="About Us"
            title="About Us"
            description="Learn about our story, values, and what drives us forward."
          />

          <div className="space-y-16 lg:space-y-24 pb-16">
            {ABOUT_SECTIONS.map((section) => {
              const isEven = section.number === '02';
              return (
                <Card
                  key={section.id}
                  className="group relative overflow-hidden bg-background/50 hover:bg-background transition-colors border border-border"
                >
                  <CardContent className="p-8 lg:p-12">
                    <div
                      className={cn(
                        'flex flex-col gap-8 items-center',
                        'lg:flex-row lg:gap-12',
                        isEven && 'lg:flex-row-reverse',
                      )}
                    >
                      {/* Content Column */}
                      <div className="flex-1 space-y-4">
                        <Badge
                          variant="default"
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground text-lg font-semibold"
                        >
                          {section.number}
                        </Badge>

                        {section.subtitle && (
                          <p className="text-sm text-foreground/70 uppercase tracking-wide">
                            {section.subtitle}
                          </p>
                        )}

                        <h2 className="text-3xl lg:text-4xl font-bold">
                          {section.title}
                        </h2>

                        <div className="space-y-4 text-foreground/80">
                          {section.paragraphs.map((para) => (
                            <p key={`${section.id}-${para.slice(0, 30)}`}>
                              {para}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Image Column */}
                      <div className="flex-1">
                        <img
                          src={section.image.src}
                          alt={section.image.alt}
                          width={800}
                          height={600}
                          className="w-full aspect-4/3 object-cover rounded-2xl lg:rounded-3xl shadow-xl hover:scale-[1.02] transition-transform duration-300"
                          loading={section.id === 'heritage' ? 'eager' : 'lazy'}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </MarketingPageWrapper>
    </MarketingLayout>
  );
}
