import type {Route} from './+types/api.$version.[graphql.json]';

const SAFE_FORWARD_HEADERS = [
  'content-type',
  'accept',
  'accept-language',
  'accept-encoding',
] as const;

const SAFE_RESPONSE_HEADERS = [
  'content-type',
  'cache-control',
  'pragma',
  'expires',
  'etag',
] as const;

const STOREFRONT_ACCESS_TOKEN_HEADER = 'X-Shopify-Storefront-Access-Token';

export async function action({params, context, request}: Route.ActionArgs) {
  const url = `https://${context.env.PUBLIC_CHECKOUT_DOMAIN}/api/${params.version}/graphql.json`;
  const body = await request.text();

  const forwardHeaders = new Headers();
  for (const header of SAFE_FORWARD_HEADERS) {
    const value = request.headers.get(header);
    if (value) {
      forwardHeaders.set(header, value);
    }
  }

  const storefrontAccessToken =
    request.headers.get(STOREFRONT_ACCESS_TOKEN_HEADER) ??
    context.env.PUBLIC_STOREFRONT_API_TOKEN;

  if (storefrontAccessToken) {
    forwardHeaders.set(STOREFRONT_ACCESS_TOKEN_HEADER, storefrontAccessToken);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: forwardHeaders,
    body,
  });

  const responseHeaders = new Headers();
  for (const header of SAFE_RESPONSE_HEADERS) {
    const value = response.headers.get(header);
    if (value) {
      responseHeaders.set(header, value);
    }
  }

  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}
