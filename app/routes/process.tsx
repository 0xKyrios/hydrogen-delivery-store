import type {Route} from './+types/process';
import {MarketingLayout} from '~/components/PageLayout';
import {MarketingHero, MarketingPageWrapper} from '~/components/marketing';
import {Badge} from '~/components/ui/badge';
import {Card, CardContent} from '~/components/ui/card';
import {cn} from '~/lib/utils';
import {renderFormattedParagraphs} from '~/lib/utils/markdown';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {SITE} from '~/lib/config/site';

interface ProcessStep {
  id: string;
  title: string;
  description: string;
  mobileDescription?: string;
  image: {
    src: string;
    alt: string;
  };
}

const PLACEHOLDER_IMAGE = '/images/placeholder.svg';

const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'step-1',
    title: 'Step One: Selection',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    mobileDescription:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step one: Selection process',
    },
  },
  {
    id: 'step-2',
    title: 'Step Two: Preparation',
    description:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    mobileDescription:
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step two: Preparation process',
    },
  },
  {
    id: 'step-3',
    title: 'Step Three: Quality Check',
    description:
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.',
    mobileDescription:
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step three: Quality assurance',
    },
  },
  {
    id: 'step-4',
    title: 'Step Four: Refinement',
    description:
      'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.',
    mobileDescription:
      'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step four: Refinement process',
    },
  },
  {
    id: 'step-5',
    title: 'Step Five: Final Review',
    description:
      'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.',
    mobileDescription:
      'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step five: Final review',
    },
  },
  {
    id: 'step-6',
    title: 'Step Six: Packaging',
    description:
      'Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum et dolorum fuga. Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio.',
    mobileDescription:
      'Similique sunt in culpa qui officia deserunt mollitia animi.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step six: Packaging and delivery',
    },
  },
  {
    id: 'step-7',
    title: 'Step Seven: Delivery',
    description:
      'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint et molestiae non recusandae. Itaque earum rerum hic tenetur a sapiente delectus.',
    mobileDescription:
      'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus.',
    image: {
      src: PLACEHOLDER_IMAGE,
      alt: 'Step seven: Final delivery',
    },
  },
];

export const meta: Route.MetaFunction = ({data}) => {
  const title = 'Our Process';
  const description =
    'Discover how we create our products — from start to finish.';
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

export default function Process() {
  return (
    <MarketingLayout>
      <MarketingPageWrapper>
        <div className="mx-auto max-w-7xl px-6">
          <MarketingHero
            subtitle="The Process"
            title="Our Process"
            description="Every step matters"
          />

          {/* Process Steps */}
          <div className="space-y-12 lg:space-y-20 pb-16">
            {PROCESS_STEPS.map((step, index) => {
              const isEven = index % 2 === 1;
              return (
                <Card
                  key={step.id}
                  className="group relative overflow-hidden bg-background/50 hover:bg-background transition-colors border border-border"
                >
                  <CardContent className="p-6 lg:p-12">
                    <div
                      className={cn(
                        'flex flex-col gap-6 items-center',
                        'lg:flex-row lg:gap-10',
                        isEven && 'lg:flex-row-reverse',
                      )}
                    >
                      {/* Content Column */}
                      <div className="flex-1 space-y-4">
                        <Badge
                          variant="default"
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground text-lg font-semibold group-hover:ring-2 ring-accent/10 ring-offset-2 transition-all"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </Badge>

                        <h2 className="text-2xl lg:text-3xl font-bold">
                          {step.title}
                        </h2>

                        {/* Mobile description */}
                        {step.mobileDescription && (
                          <div className="lg:hidden space-y-4 text-foreground/80 text-base leading-relaxed">
                            {renderFormattedParagraphs(step.mobileDescription)}
                          </div>
                        )}

                        {/* Desktop description */}
                        <div className="hidden lg:block space-y-4 text-foreground/80 text-lg leading-relaxed">
                          {renderFormattedParagraphs(step.description)}
                        </div>

                        {/* Fallback for steps without mobileDescription */}
                        {!step.mobileDescription && (
                          <div className="lg:hidden space-y-4 text-foreground/80 text-base leading-relaxed">
                            {renderFormattedParagraphs(step.description)}
                          </div>
                        )}
                      </div>

                      {/* Image Column */}
                      <div className="flex-1">
                        <img
                          src={step.image.src}
                          alt={step.image.alt}
                          width={800}
                          height={600}
                          className="w-full aspect-4/3 object-cover rounded-2xl lg:rounded-3xl shadow-xl hover:scale-[1.01] transition-transform duration-300"
                          loading={index === 0 ? 'eager' : 'lazy'}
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
