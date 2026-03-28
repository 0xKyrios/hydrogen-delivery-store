import {sentryReactRouter} from '@sentry/react-router';
import {defineConfig, type PluginOption} from 'vite';
import {hydrogen} from '@shopify/hydrogen/vite';
import {oxygen} from '@shopify/mini-oxygen/vite';
import {reactRouter} from '@react-router/dev/vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig((config) => {
  const appVersion = process.env.npm_package_version || 'dev';
  const plugins: PluginOption[] = [
    tailwindcss(),
    hydrogen(),
    oxygen(),
    reactRouter(),
    tsconfigPaths(),
  ];

  // Only add Sentry plugin when auth token is available (production builds)
  if (
    process.env.SENTRY_AUTH_TOKEN &&
    process.env.SENTRY_ORG &&
    process.env.SENTRY_PROJECT
  ) {
    plugins.push(
      sentryReactRouter(
        {
          org: process.env.SENTRY_ORG,
          project: process.env.SENTRY_PROJECT,
          authToken: process.env.SENTRY_AUTH_TOKEN,
          release: {
            name: `store@${appVersion}`,
          },
        },
        config,
      ),
    );
  }

  return {
    plugins,
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
    },
    optimizeDeps: {
      exclude: ['vitest', '@vitest/pretty-format', 'tinyrainbow'],
    },
    build: {
      // Allow a strict Content-Security-Policy
      // without inlining assets as base64:
      assetsInlineLimit: 0,
      // Generate source maps for Sentry (uploaded during build, not shipped to client)
      sourcemap: Boolean(process.env.SENTRY_AUTH_TOKEN),
      rollupOptions: {
        external: [
          /\.test\.(ts|tsx)$/,
          /vitest/,
          /@vitest/,
          /tinyrainbow/,
          /@testing-library/,
        ],
      },
    },
    ssr: {
      external: [
        'tty',
        'util',
        'fs',
        'path',
        'stream',
        'vitest',
        '@vitest/pretty-format',
        'tinyrainbow',
        '@testing-library/jest-dom',
        '@testing-library/react',
      ],
      optimizeDeps: {
        /**
         * Include dependencies here if they throw CJS<>ESM errors.
         * For example, for the following error:
         *
         * > ReferenceError: module is not defined
         * >   at /Users/.../node_modules/example-dep/index.js:1:1
         *
         * Include 'example-dep' in the array below.
         * @see https://vitejs.dev/config/dep-optimization-options
         */
        include: ['set-cookie-parser', 'cookie', 'react-router'],
      },
    },
    server: {
      allowedHosts: ['.tryhydrogen.dev'],
    },
  };
});
