import {useLoaderData} from 'react-router';
import type {Route} from './+types/policies.$handle';
import {type Shop} from '@shopify/hydrogen/storefront-api-types';
import {MarketingLayout} from '~/components/PageLayout';
import {MarketingHero, MarketingPageWrapper} from '~/components/marketing';
import {Card, CardContent} from '~/components/ui/card';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {SITE} from '~/lib/config/site';

type SelectedPolicies = keyof Pick<
  Shop,
  'privacyPolicy' | 'shippingPolicy' | 'termsOfService' | 'refundPolicy'
>;

export const meta: Route.MetaFunction = ({data}) => {
  const title = data?.policy?.title
    ? `${data.policy.title} | ${SITE.name}`
    : `Policy | ${SITE.name}`;
  const description = data?.policy?.title
    ? `Read our ${data.policy.title.toLowerCase()} to understand your rights and responsibilities.`
    : 'Read our policies to understand your rights and responsibilities.';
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

export async function loader({params, context, request}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Response('No handle was passed in', {status: 404});
  }

  const policyName = params.handle.replace(
    /-([a-z])/g,
    (_: unknown, m1: string) => m1.toUpperCase(),
  ) as SelectedPolicies;

  const allowedPolicyHandles: SelectedPolicies[] = [
    'privacyPolicy',
    'shippingPolicy',
    'termsOfService',
    'refundPolicy',
  ];

  if (!allowedPolicyHandles.includes(policyName)) {
    throw new Response('Invalid policy handle', {status: 404});
  }

  const data = await context.storefront.query(POLICY_CONTENT_QUERY, {
    variables: {
      privacyPolicy: false,
      shippingPolicy: false,
      termsOfService: false,
      refundPolicy: false,
      [policyName]: true,
      language: context.storefront.i18n?.language,
    },
  });

  const policy = data.shop?.[policyName];

  if (!policy) {
    throw new Response('Could not find the policy', {status: 404});
  }

  return {
    policy,
    canonicalUrl: getCanonicalUrl(request),
    baseUrl: getBaseUrl(request),
  };
}

export default function Policy() {
  const {policy} = useLoaderData<typeof loader>();

  return (
    <MarketingLayout>
      <MarketingPageWrapper>
        <div className="mx-auto max-w-7xl px-6">
          <MarketingHero
            title={policy.title}
            description={`Read our ${policy.title.toLowerCase()} to understand your rights and responsibilities.`}
          />

          <div className="pb-16">
            <Card className="bg-background/50 border border-border">
              <CardContent className="p-8 lg:p-12">
                <div
                  className="text-sm sm:text-base leading-relaxed prose prose-slate max-w-none"
                  dangerouslySetInnerHTML={{__html: policy.body}}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </MarketingPageWrapper>
    </MarketingLayout>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/Shop
const POLICY_CONTENT_QUERY = `#graphql
  fragment Policy on ShopPolicy {
    body
    handle
    id
    title
    url
  }
  query Policy(
    $country: CountryCode
    $language: LanguageCode
    $privacyPolicy: Boolean!
    $refundPolicy: Boolean!
    $shippingPolicy: Boolean!
    $termsOfService: Boolean!
  ) @inContext(language: $language, country: $country) {
    shop {
      privacyPolicy @include(if: $privacyPolicy) {
        ...Policy
      }
      shippingPolicy @include(if: $shippingPolicy) {
        ...Policy
      }
      termsOfService @include(if: $termsOfService) {
        ...Policy
      }
      refundPolicy @include(if: $refundPolicy) {
        ...Policy
      }
    }
  }
` as const;
