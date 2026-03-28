# Setup Guide

Complete instructions for setting up this Hydrogen storefront.

## Prerequisites

- Node.js 22.0.0 or 24.0.0
- pnpm 9.15.0 or higher
- Shopify store with Hydrogen channel enabled

## 1. Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Required - Shopify credentials
PUBLIC_STORE_DOMAIN=your-store.myshopify.com
PUBLIC_STOREFRONT_API_TOKEN=your_storefront_api_token
SESSION_SECRET=random_string_for_cookies

# Optional - Analytics & Monitoring
PUBLIC_GTM_CONTAINER_ID=GTM-XXXXXX
PUBLIC_META_PIXEL_ID=xxxxxxxx
PUBLIC_SENTRY_DSN=https://...
```

### Getting Your Shopify Credentials

1. **Store Domain**: Your Shopify store URL (e.g., `your-store.myshopify.com`)
2. **Storefront API Token**:
   - Go to Shopify Admin → Settings → Apps and sales channels
   - Click "Develop apps" → "Create an app"
   - Enable "Storefront API integration"
   - Install the app and copy the Storefront access token
3. **Session Secret**: Generate a random string (at least 32 characters)

## 2. Site Configuration

Edit `app/lib/config/site.ts`:

### Basic Information

```typescript
name: 'Your Store Name',
canonicalDomain: 'https://yourdomain.com',
```

### Logo

Add your logo to `public/images/` and configure:

```typescript
logos: {
  primary: '/images/your-logo.png',
  white: '/images/your-logo-white.png',
  mark: '/images/your-logo-mark.png',
}
```

**Logo Requirements**:

- **Primary**: Default logo for headers (recommended: 200x50px PNG/SVG)
- **White**: Logo for dark backgrounds
- **Mark**: Favicon/small icon only (optional)

### Contact Information

```typescript
contact: {
  email: 'hello@yourstore.com',
  phone: '+1234567890',
  whatsapp: '+1234567890',
  address: 'Your Store Address',
  businessHours: 'Mon-Fri: 9AM - 5PM',
}
```

### Regional Settings

```typescript
regional: {
  timezone: 'America/New_York', // IANA timezone - CRITICAL for cutoff calculations
}
```

**Important**: Set the correct timezone for accurate order cutoff calculations.

### Social Media

```typescript
social: {
  facebook: 'https://facebook.com/yourstore',
  instagram: 'https://instagram.com/yourstore',
  tiktok: 'https://tiktok.com/@yourstore',
}
```

Leave empty strings to hide social icons.

## 3. Anchor Products Setup

Anchor products are invisible Shopify products that track fulfillment methods in the cart.

### Create Anchor Products in Shopify

1. **Pickup Anchor**:
   - Create product named "Pickup Method" (or similar)
   - Set handle: `pick-up`
   - Add variant with SKU: `METHOD-PICKUP`
   - Price: $0 or your pickup fee
   - Make product unavailable on all channels (hidden)

2. **Delivery Anchor**:
   - Create product named "Delivery Method"
   - Set handle: `delivery`
   - Add variants for different delivery tiers if needed
   - SKU format: `METHOD-DELIVERY-{tier}`
   - Make product unavailable on all channels

### Configure Variant IDs

Get variant IDs from Shopify and configure in `site.ts`:

```typescript
shopify: {
  anchorProducts: {
    pickup: {
      handle: 'pick-up',
      variantId: 'gid://shopify/ProductVariant/YOUR_VARIANT_ID_HERE', // From Shopify
    },
    delivery: {
      handle: 'delivery',
      variantId: '', // Leave empty - variants resolved dynamically
    },
  },
}
```

**To find variant IDs**: Use Shopify GraphiQL app or inspect product in admin.

## 4. Product Categories

Customize product organization in `app/lib/config/productCategories.ts`:

Default categories:

- `seasonal` - Limited time offerings
- `featured` - Customer favorites
- `standard` - Available daily
- `limited` - While supplies last
- `accessories` - Complementary items
- `default` - Other items

Each category has:

- `title` - Display title
- `subtitle` - Short description
- `navLabel` - Navigation label
- `order` - Sort order (1-6)
- `showInNavigation` - Show in nav dropdown

## 5. Business Rules Configuration

### Time Slots

Configure pickup and delivery windows in `app/lib/config/orderDefaults.ts`:

```typescript
delivery: {
  timeSlots: [
    {id: '10_15', label: '10 AM - 3 PM', start: '10:00', end: '15:00'},
    // Add more slots as needed
  ],
},
pickup: {
  timeSlots: [
    {id: '11_12', label: '11 AM', start: '11:00', end: '12:00'},
    {id: '12_13', label: '12 PM', start: '12:00', end: '13:00'},
    // Add hourly slots
  ],
},
```

Time format: `HH:MM` (24-hour format)
ID format: `{start}_{end}` (used for routing/validation)

### Cutoff Times

```typescript
cutoffs: {
  standard: {
    daysBefore: 1,  // 1 day notice
    hour: 20,       // 8:00 PM
    minute: 0,
  },
  fresh: {
    daysBefore: 2,  // 2 days notice for fresh items
    hour: 20,
    minute: 0,
  },
}
```

### Fresh Roast Days

```typescript
freshRoastDays: [6, 0], // Saturday (6) and Sunday (0)
```

Set which days fresh products are available (0=Sunday, 6=Saturday).

## 6. Special Event Overrides

For holiday hours or special events, edit `app/lib/config/fulfillmentOverrides.ts`:

```typescript
export const TIME_SLOT_OVERRIDES: TimeSlotOverride[] = [
  {
    date: '2024-12-25', // YYYY-MM-DD format
    method: 'pickup',
    slots: [{id: '09_12', label: '9 AM - 12 PM', start: '09:00', end: '12:00'}],
  },
];
```

Note: Store closures are managed via Shopify metaobjects (see Shopify Configuration).

## 7. Content Customization

### Homepage

Edit these files for homepage content:

- `app/components/home/HeroSection.tsx` - Hero banner
- `app/components/home/StorySection.tsx` - Story section
- `app/components/home/CommunitySection.tsx` - Newsletter/social

### About & Process Pages

Replace lorem ipsum content:

- `app/routes/about.tsx` - About page sections
- `app/routes/process.tsx` - Process/story steps

### Navigation

Edit `app/lib/navigation.ts` to customize menu structure.

## 8. Build & Deploy

### Development

```bash
pnpm dev
```

### Production Build

```bash
pnpm build
```

### Testing

```bash
pnpm test        # Run tests in watch mode
pnpm test:run    # Run tests once
```

### Code Quality

```bash
pnpm lint        # ESLint check
pnpm typecheck   # TypeScript check
```

### Deploy to Shopify Oxygen

1. Push code to GitHub
2. Connect repository in Shopify Admin → Hydrogen
3. Deploy automatically via GitHub Actions (included)

## Next Steps

See **[Shopify Configuration](SHOPIFY_CONFIG.md)** for detailed admin setup:

- Metafield configuration
- Metaobject types
- Product tag conventions
- Required Shopify resources
