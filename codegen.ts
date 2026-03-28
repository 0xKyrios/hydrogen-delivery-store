import type {CodegenConfig} from '@graphql-codegen/cli';
import {preset, pluckConfig, getSchema} from '@shopify/hydrogen-codegen';

export default {
  overwrite: true,
  pluckConfig,
  generates: {
    'storefrontapi.generated.d.ts': {
      // Use bundled 2026-01 schema from hydrogen-codegen
      schema: getSchema('storefront'),
      preset,
      documents: [
        './*.{ts,tsx,js,jsx}',
        './app/**/*.{ts,tsx,js,jsx}',
        // Exclude customer-account files - they use a different API
        '!./app/graphql/customer-account/**/*',
      ],
    },
    'customer-accountapi.generated.d.ts': {
      schema: getSchema('customer-account'),
      preset,
      documents: ['./app/graphql/customer-account/**/*.{ts,tsx,js,jsx}'],
    },
  },
} as CodegenConfig;
