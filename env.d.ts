/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />
/// <reference types="@shopify/hydrogen/react-router-types" />

// Enhance TypeScript's built-in typings.
import '@total-typescript/ts-reset';

declare global {
  interface Env {
    PUBLIC_GTM_CONTAINER_ID?: string;
    PUBLIC_META_PIXEL_ID?: string;
    PUBLIC_SENTRY_DSN?: string;
    PUBLIC_SENTRY_ENVIRONMENT?: string;
    INTERNAL_API_KEY?: string;
  }

  interface Window {
    __SENTRY_DSN__?: string;
    __SENTRY_ENV__?: string;
    fbq?: MetaPixelFunction;
    _fbq?: MetaPixelFunction;
  }
}

interface MetaPixelFunction {
  // Specific overloads for type-safe calls
  (action: 'init', pixelId: string): void;
  (action: 'track', eventName: string, params?: Record<string, unknown>): void;
  (
    action: 'trackCustom',
    eventName: string,
    params?: Record<string, unknown>,
  ): void;
  // General signature for union action types
  (
    action: 'init' | 'track' | 'trackCustom',
    eventNameOrPixelId: string,
    params?: Record<string, unknown>,
  ): void;
  callMethod?: MetaPixelFunction;
  queue?: unknown[];
  push: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
}
