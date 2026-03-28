import {useLoaderData, Link} from 'react-router';
import type {Route} from './+types/policies._index';
import type {PoliciesQuery, PolicyItemFragment} from 'storefrontapi.generated';
import {MarketingLayout} from '~/components/PageLayout';
import {MarketingHero, MarketingPageWrapper} from '~/components/marketing';
import {Card, CardContent} from '~/components/ui/card';
import {createPageMeta, getBaseUrl, getCanonicalUrl} from '~/lib/utils/meta';
import {SITE} from '~/lib/config/site';

export const meta: Route.MetaFunction = ({data}) => {
  const title = 'Policies';
  const description =
    'Our policies and guidelines for shipping, privacy, and terms of service.';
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

export async function loader({context, request}: Route.LoaderArgs) {
  const data: PoliciesQuery = await context.storefront.query(POLICIES_QUERY);
  const canonicalUrl = getCanonicalUrl(request);
  const baseUrl = getBaseUrl(request);

  const shopPolicies = data.shop;
  const policies: PolicyItemFragment[] = [
    shopPolicies?.privacyPolicy,
    shopPolicies?.shippingPolicy,
    shopPolicies?.termsOfService,
    shopPolicies?.refundPolicy,
    shopPolicies?.subscriptionPolicy,
  ].filter((policy): policy is PolicyItemFragment => policy != null);

  if (!policies.length) {
    throw new Response('No policies found', {status: 404});
  }

  return {policies, canonicalUrl, baseUrl};
}

export default function Policies() {
  const {policies} = useLoaderData<typeof loader>();

  return (
    <MarketingLayout>
      <MarketingPageWrapper>
        <div className="mx-auto max-w-7xl px-6">
          <MarketingHero
            title="Our Policies"
            description="Our policies and guidelines for shipping, privacy, and terms of service."
          />

          <div className="pb-16">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {policies.map((policy) => (
                <Card
                  key={policy.id}
                  className="group bg-background/50 hover:bg-background transition-colors border border-border hover:border-border hover:shadow-lg"
                >
                  <CardContent className="p-6">
                    <Link
                      to={`/policies/${policy.handle}`}
                      className="block h-full no-underline"
                    >
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-accent transition-colors mb-2">
                        {policy.title}
                      </h3>
                      <p className="text-sm text-foreground/70 group-hover:text-foreground/90 transition-colors">
                        Read our {policy.title.toLowerCase()} to understand your
                        rights and responsibilities.
                      </p>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </MarketingPageWrapper>
    </MarketingLayout>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        id
        title
        handle
      }
    }
  }
` as const;
