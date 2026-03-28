# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial open-source release
- Comprehensive documentation (SETUP.md, SHOPIFY_CONFIG.md, CONTRIBUTING.md)
- Generic product categories (seasonal, featured, standard, limited, accessories)
- Lorem ipsum placeholder content for About and Process pages
- Configurable anchor products via site.ts
- Package name set to `hydrogen-delivery-store`
- PUBLIC_CHECKOUT_DOMAIN environment variable documentation

### Changed

- Removed hardcoded CNY 2026 dates (now managed via Shopify metaobjects)
- Updated CHANGELOG from Shopify skeleton template to project-specific
- Made pickup variant ID configurable (empty by default)
- Simplified fulfillment overrides (removed closed dates feature, now in metaobjects)
- Updated homepage content to be generic

### Removed

- Hardcoded Chinese New Year 2026 fulfillment overrides
- Hardcoded closed dates (migrated to Shopify metaobjects)
- Dead code: unused main-menu query
- Old skeleton template changelog entries

## [1.0.0] - 2026-03-28

### Added

- Pickup and delivery fulfillment methods with time slot selection
- Product categories with configurable organization
- Add-on system (paid and complimentary)
- Seasonal events with date-based visibility
- Store banners via Shopify metaobjects
- Cart management with optimistic updates
- Mobile-first responsive design
- SEO optimization (meta tags, JSON-LD, Open Graph)
- Analytics integration (GTM, Meta Pixel, Sentry)
- Gift card support
- Newsletter signup

### Tech Stack

- Shopify Hydrogen 2026.1
- React Router v7
- TypeScript (strict mode)
- Tailwind CSS v4
- shadcn/ui components
- Vitest + React Testing Library
