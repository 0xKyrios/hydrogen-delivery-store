import {ServerRouter} from 'react-router';
import type {HandleErrorFunction, EntryContext} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {
  createContentSecurityPolicy,
  type HydrogenRouterContextProvider,
} from '@shopify/hydrogen';

const CACHE_CONTROL_PUBLIC =
  'public, max-age=3600, stale-while-revalidate=86400';
const CACHE_CONTROL_PRIVATE = 'private, no-store';

export const handleError: HandleErrorFunction = (error, {request}) => {
  // React Router may abort some interrupted requests, don't log those
  if (!request.signal.aborted) {
    console.error(error);
  }
};

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: HydrogenRouterContextProvider,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    scriptSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://*.googletagmanager.com',
      'https://www.instagram.com',
      'https://*.cdninstagram.com',
      'https://connect.facebook.net',
      'https://analytics.tiktok.com',
      'https://*.tiktok.com',
    ],
    styleSrc: ["'self'", "'unsafe-inline'"],
    fontSrc: ["'self'", 'https://cdn.shopify.com'],
    imgSrc: [
      "'self'",
      'https://cdn.shopify.com',
      'https://*.google-analytics.com',
      'https://*.googletagmanager.com',
      'https://*.cdninstagram.com',
      'https://*.fbcdn.net',
      'https://www.facebook.com',
      'https://www.google.co.jp',
    ],
    connectSrc: [
      "'self'",
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://*.googletagmanager.com',
      'https://www.instagram.com',
      'https://*.cdninstagram.com',
      'https://*.sentry.io',
      'https://www.facebook.com',
      'https://connect.facebook.net',
      'https://analytics.tiktok.com',
      'https://*.tiktok.com',
    ],
    workerSrc: ["'self'", 'blob:'],
    frameSrc: ['https://www.instagram.com'],
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  if (!responseHeaders.has('Cache-Control')) {
    responseHeaders.set(
      'Cache-Control',
      responseHeaders.has('Set-Cookie')
        ? CACHE_CONTROL_PRIVATE
        : CACHE_CONTROL_PUBLIC,
    );
  }

  return new Response(
    body.pipeThrough(
      new TransformStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('<!DOCTYPE html>\n'));
        },
        transform(chunk, controller) {
          controller.enqueue(chunk);
        },
      }),
    ),
    {
      headers: responseHeaders,
      status: responseStatusCode,
    },
  );
}
