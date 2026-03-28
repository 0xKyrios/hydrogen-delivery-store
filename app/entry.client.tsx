import {HydratedRouter} from 'react-router/dom';
import {startTransition, StrictMode} from 'react';
import {hydrateRoot} from 'react-dom/client';
import {NonceProvider} from '@shopify/hydrogen';
import {sentryBeforeSend} from '~/lib/utils/sentryFilters';
import {SITE} from '~/lib/config/site';

// Defensive shim for GTM bug in some iOS in-app browsers.
if (typeof window !== 'undefined') {
  const w = window as typeof window & {
    webkit?: {messageHandlers?: Record<string, unknown>};
  };
  w.webkit ??= {};
  w.webkit.messageHandlers ??= {};
}

const sentryDsn = window.__SENTRY_DSN__;
const sentryEnv = window.__SENTRY_ENV__ || 'development';

declare const __APP_VERSION__: string;

if (sentryDsn) {
  void import('@sentry/react-router/cloudflare').then((Sentry) => {
    Sentry.init({
      dsn: sentryDsn,
      environment: sentryEnv,
      release: `${SITE.branding.keyPrefix}@${typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev'}`,
      integrations: [
        Sentry.reactRouterTracingIntegration(),
        Sentry.replayIntegration(),
      ],
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 1.0,
      replaysOnErrorSampleRate: 1.0,
      beforeSend: sentryBeforeSend,
    });
  });
}

if (!window.location.origin.includes('webcache.googleusercontent.com')) {
  startTransition(() => {
    const existingNonce =
      document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce;

    hydrateRoot(
      document,
      <StrictMode>
        <NonceProvider value={existingNonce}>
          <HydratedRouter />
        </NonceProvider>
      </StrictMode>,
    );
  });
}
