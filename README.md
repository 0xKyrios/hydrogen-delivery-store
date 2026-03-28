# Hydrogen Delivery Store

A headless Shopify storefront with delivery and pickup ordering, built with [Shopify Hydrogen](https://hydrogen.shopify.dev/) and [React Router v7](https://reactrouter.com/).

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev/)
[![Shopify](https://img.shields.io/badge/Shopify-Hydrogen-96BF48)](https://hydrogen.shopify.dev/)

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd hydrogen-delivery-store

# Install dependencies (requires pnpm)
pnpm install

# Copy and configure environment variables
cp .env.example .env

# Run development server
pnpm dev
```

## Documentation

- **[Setup Guide](docs/SETUP.md)** - Complete setup instructions
- **[Shopify Configuration](docs/SHOPIFY_CONFIG.md)** - Detailed Shopify admin setup
- **[Contributing](CONTRIBUTING.md)** - How to contribute

## Features

- **Delivery & Pickup** - Configurable fulfillment methods with time slot selection
- **Product Categories** - Organized by seasonal, featured, standard, limited, accessories
- **Add-on System** - Support for paid and complimentary product add-ons
- **Seasonal Events** - Special collections with date-based visibility
- **Store Banners** - Configurable announcement banners via Shopify metaobjects
- **Cart Management** - Optimistic UI updates with server-side validation
- **Gift Cards** - Add and remove gift card codes at cart level
- **Analytics** - Pluggable GTM, Meta Pixel, and Sentry integration
- **Mobile-First** - Responsive layouts with Tailwind CSS v4

## Tech Stack

| Layer       | Tool                                      |
| ----------- | ----------------------------------------- |
| Framework   | Shopify Hydrogen 2026.1 / React Router v7 |
| Language    | TypeScript (strict mode)                  |
| Styling     | Tailwind CSS v4 + shadcn/ui (Radix)       |
| Build       | Vite                                      |
| Testing     | Vitest + React Testing Library            |
| Package Mgr | pnpm 9.15+                                |
| Deployment  | Shopify Oxygen                            |

## Requirements

- **Node.js** 22.0.0 or 24.0.0
- **pnpm** 9.15.0+

## Project Structure

```
app/
├── routes/         # File-based routing (React Router v7)
├── components/     # React components
│   └── ui/         # shadcn/ui primitives (Radix + Tailwind)
├── lib/
│   ├── config/     # Site and business configuration
│   ├── services/   # Server-side service modules
│   ├── utils/      # Shared utility functions
│   ├── schemas/    # Zod validation schemas
│   ├── types/      # TypeScript type definitions
│   ├── fragments/  # GraphQL fragments
│   └── blog/       # Blog utilities
├── hooks/          # Client-side React hooks
├── graphql/        # GraphQL queries
└── styles/         # Global styles

public/             # Static assets
├── images/         # Logo and product images
└── fonts/          # Custom fonts

docs/               # Documentation
├── SETUP.md        # Setup instructions
└── SHOPIFY_CONFIG.md  # Shopify configuration
```

## Scripts

| Command              | Description                             |
| -------------------- | --------------------------------------- |
| `pnpm dev`           | Start development server with codegen   |
| `pnpm build`         | Production build (includes codegen)     |
| `pnpm preview`       | Preview the production build locally    |
| `pnpm codegen`       | Regenerate GraphQL & React Router types |
| `pnpm lint`          | ESLint (warnings treated as errors)     |
| `pnpm lint --fix`    | Auto-fix lint issues                    |
| `pnpm typecheck`     | TypeScript strict checking              |
| `pnpm test`          | Run tests in watch mode                 |
| `pnpm test:run`      | Run tests once                          |
| `pnpm test:coverage` | Generate coverage report                |

## Deployment

### Shopify Oxygen

1. Push to your GitHub repository.
2. Connect the repo in the [Shopify Oxygen dashboard](https://oxygen.shopify.dev/).
3. Set environment variables in the Oxygen dashboard.
4. Every push to `main` triggers a production deployment.

## GraphQL Codegen

Queries and fragments use inline `#graphql` tags. After modifying any query or fragment:

```bash
pnpm codegen
```

This regenerates type definitions alongside source files (`storefrontapi.generated.d.ts`).

## Configuration

Runtime secrets and integrations are configured through environment variables. See [.env.example](./.env.example) for the full list.

**Brand identity, product categories, time slots, and business rules** are configured in `app/lib/config/`:

- `site.ts` - Store name, domain, logos, contact info
- `productCategories.ts` - Product organization
- `orderDefaults.ts` - Time slots and cutoff times
- `fulfillmentOverrides.ts` - Holiday hours and special events

## Testing

Tests are colocated with source files using a `.test.ts` / `.test.tsx` suffix.

```bash
pnpm test:run          # single run
pnpm test              # watch mode
pnpm test:coverage     # coverage report
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

[MIT](./LICENSE)

## Acknowledgments

Built on [Shopify Hydrogen](https://github.com/Shopify/hydrogen). See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for attribution.
