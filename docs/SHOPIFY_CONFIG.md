# Shopify Configuration Guide

Detailed instructions for configuring your Shopify store to work with this Hydrogen template.

## Table of Contents

1. [Required Metafields](#required-metafields)
2. [Metaobject Types](#metaobject-types)
3. [Product Tags](#product-tags)
4. [Required Resources](#required-resources)
5. [Anchor Products](#anchor-products)
6. [Delivery Tiers](#delivery-tiers)

---

## Required Metafields

### Shop-Level Metafields

Configure these in **Shopify Admin → Settings → Custom data → Metafields for store**:

| Namespace | Key                   | Type                 | Description                          |
| --------- | --------------------- | -------------------- | ------------------------------------ |
| `custom`  | `delivery_tiers`      | JSON                 | Delivery pricing tiers configuration |
| `custom`  | `homepage_collection` | Collection reference | Featured collection for homepage     |

### Product-Level Metafields

Configure in **Settings → Custom data → Metafields for products**:

| Namespace | Key                    | Type                      | Description               |
| --------- | ---------------------- | ------------------------- | ------------------------- |
| `custom`  | `blackout_dates`       | JSON or List (text)       | Dates product unavailable |
| `custom`  | `short_description`    | Text                      | Product card subtitle     |
| `custom`  | `add_on_products`      | List (variant references) | Paid add-on variants      |
| `custom`  | `complimentary_add_on` | List (variant references) | Free add-on variants      |
| `custom`  | `custom_type`          | Text                      | Custom product category   |

### Article/Blog Metafields

Configure in **Settings → Custom data → Metafields for articles**:

| Namespace | Key                    | Type             | Description            |
| --------- | ---------------------- | ---------------- | ---------------------- |
| `custom`  | `subtitle`             | Single-line text | Article subtitle       |
| `custom`  | `hero_image_caption`   | Multi-line text  | Hero image caption     |
| `article` | `author_bio`           | Multi-line text  | Author biography       |
| `article` | `reading_time_minutes` | Integer          | Estimated reading time |

---

## Metaobject Types

Create these metaobject types in **Shopify Admin → Content → Metaobjects**:

### 1. Date Rule (`date_rule`)

For availability overrides and store closures.

**Fields:**

| Name          | Type             | Validation                                            | Description                |
| ------------- | ---------------- | ----------------------------------------------------- | -------------------------- |
| `date`        | Date             | Required                                              | Date in YYYY-MM-DD format  |
| `rule_type`   | Single-line text | `STORE_CLOSED`, `NO_FRESH_ROAST`, `EXTRA_FRESH_ROAST` | Type of override           |
| `description` | Multi-line text  | Optional                                              | Human-readable description |

**Example entries:**

- Date: `2024-12-25`, Rule type: `STORE_CLOSED`, Description: "Christmas Day"
- Date: `2026-04-01`, Rule type: `NO_FRESH_ROAST`, Description: "No fresh roasts"

### 2. Seasonal Event (`seasonal_event`)

For limited-time product collections.

**Fields:**

| Name                  | Type                 | Validation | Description                                   |
| --------------------- | -------------------- | ---------- | --------------------------------------------- |
| `name`                | Single-line text     | Required   | Event name (internal)                         |
| `section_title`       | Single-line text     | Required   | Display title on homepage                     |
| `collection`          | Collection reference | Required   | Products to feature                           |
| `visibility_start`    | Date                 | Required   | When to start showing                         |
| `visibility_end`      | Date                 | Required   | When to stop showing                          |
| `active_dates`        | JSON                 | Required   | Array of dates `["2024-12-20", "2024-12-21"]` |
| `seasonal_only_dates` | JSON                 | Optional   | Dates showing ONLY seasonal products          |
| `description`         | Multi-line text      | Optional   | Event description                             |

**Example:**

```json
{
  "name": "Chinese New Year 2026",
  "section_title": "CNY Specials",
  "collection": "cny-2026",
  "visibility_start": "2026-01-15",
  "visibility_end": "2026-02-20",
  "active_dates": [
    "2026-02-14",
    "2026-02-15",
    "2026-02-16",
    "2026-02-17",
    "2026-02-18"
  ],
  "seasonal_only_dates": [],
  "description": "Special roasts for Chinese New Year"
}
```

### 3. Store Banner (`banner`)

For announcement banners.

**Fields:**

| Name         | Type            | Description                    |
| ------------ | --------------- | ------------------------------ |
| `message`    | Multi-line text | Banner content (supports HTML) |
| `start_date` | Date and time   | When to start showing          |
| `end_date`   | Date and time   | When to stop showing           |

### 4. Products Info Banner (`products_info_banner`)

For informational messages on products page.

**Fields:**

| Name         | Type      | Description           |
| ------------ | --------- | --------------------- |
| `content`    | Rich text | Banner content        |
| `start_date` | Date      | When to start showing |
| `end_date`   | Date      | When to stop showing  |

---

## Product Tags

Product tags control categorization, availability, and display. Add tags in **Product → Organization → Tags**.

### Category Tags

Tags that determine which product category a product appears in:

| Tag           | Category            | Display                              |
| ------------- | ------------------- | ------------------------------------ |
| `seasonal`    | Seasonal Collection | Featured on homepage during events   |
| `featured`    | Featured Products   | Customer favorites                   |
| `standard`    | Standard Collection | Regular products                     |
| `limited`     | Limited Edition     | Limited quantity/while supplies last |
| `accessories` | Accessories         | Complementary items                  |

**Note**: Products without category tags go to `default` category.

### Fresh Product Tags

Tags that trigger special availability rules (longer lead times, specific days):

| Tag           | Behavior                                                        |
| ------------- | --------------------------------------------------------------- |
| `fresh`       | 2-day notice required, availability limited to fresh roast days |
| `fresh_roast` | Same as `fresh`                                                 |
| `fresh-roast` | Same as `fresh`                                                 |
| `fresh roast` | Same as `fresh`                                                 |
| `special`     | Same availability rules as fresh products                       |

Configure fresh roast days in `app/lib/config/orderDefaults.ts`:

```typescript
freshRoastDays: [6, 0]; // Saturday and Sunday
```

### Filter Tags (Excluded)

Tags starting with `filter:` are **excluded** from fresh product detection:

- `filter:fresh` - Explicitly NOT a fresh product
- `filter:featured` - Organizational tag only
- Any tag starting with `filter:`

Use these to organize products without triggering fresh product rules.

### Navigation Tags

| Tag            | Purpose                                     |
| -------------- | ------------------------------------------- |
| `nav-featured` | Article appears in main navigation dropdown |

Add to blog articles to feature them in the navigation menu.

---

## Required Resources

### Menus

Create in **Shopify Admin → Online Store → Navigation**:

**Footer Menu** (handle: `footer`):

- Create menu with handle `footer`
- Add links as needed
- Fetched automatically by `root.tsx`

### Blogs

Create in **Shopify Admin → Online Store → Blog posts**:

| Handle       | Purpose                 |
| ------------ | ----------------------- |
| `general`    | Guides & Stories        |
| `faq`        | Help & Info articles    |
| `happenings` | Events & Collaborations |
| `news`       | Legacy news (optional)  |

**Note**: The `happenings` blog is also used for featured navigation. Articles tagged `nav-featured` appear in the main nav.

### Collections

Create collections as needed. The homepage featured collection is configured via metafield:

1. Create a collection (e.g., `home-page`)
2. Set the `custom.homepage_collection` shop metafield to reference this collection

---

## Anchor Products

Anchor products are invisible Shopify products that track fulfillment methods in the cart.

### Creating Pickup Anchor

1. Go to **Products → Add product**
2. **Title**: "Pickup Method" (or similar)
3. **Handle**: `pick-up` (must match `site.ts` config)
4. **SKU**: `METHOD-PICKUP`
5. **Price**: Set your pickup fee (or $0)
6. **Inventory**: Set to "Continue selling when out of stock"
7. **Availability**: **Uncheck** "Online Store" and all channels (make invisible)
8. Save and note the **Variant ID** (you'll need it for `site.ts`)

### Creating Delivery Anchor

1. Go to **Products → Add product**
2. **Title**: "Delivery Method"
3. **Handle**: `delivery`
4. Create variants for different delivery tiers if needed:
   - SKU format: `METHOD-DELIVERY-{tier}`
   - Example: `METHOD-DELIVERY-1`, `METHOD-DELIVERY-2`
5. **Availability**: **Uncheck** all channels (make invisible)
6. Save (variant IDs resolved dynamically based on delivery tier)

### Configuring in Code

Update `app/lib/config/site.ts`:

```typescript
shopify: {
  anchorProducts: {
    pickup: {
      handle: 'pick-up',
      variantId: 'gid://shopify/ProductVariant/YOUR_VARIANT_ID_HERE',
    },
    delivery: {
      handle: 'delivery',
      variantId: '', // Leave empty - resolved dynamically
    },
  },
}
```

**To find variant IDs**:

1. Use [Shopify GraphiQL app](https://apps.shopify.com/graphiql)
2. Or inspect the product variant in browser DevTools while editing in Shopify admin
3. The ID format is: `gid://shopify/ProductVariant/1234567890`

---

## Delivery Tiers

Delivery tiers define pricing based on cart value. Configure via shop metafield.

### JSON Schema

```json
{
  "tiers": [
    {
      "min": 0,
      "max": 49.99,
      "fee": 30,
      "label": "Small order fee"
    },
    {
      "min": 50,
      "max": 89.99,
      "fee": 12,
      "label": "Standard delivery"
    },
    {
      "min": 90,
      "max": null,
      "fee": 0,
      "label": "Free delivery"
    }
  ],
  "freeThreshold": 90
}
```

### Field Definitions

| Field           | Type           | Description                                      |
| --------------- | -------------- | ------------------------------------------------ |
| `tiers`         | Array          | Ordered list of price tiers                      |
| `tiers[].min`   | Number         | Minimum cart value (inclusive)                   |
| `tiers[].max`   | Number or null | Maximum cart value (inclusive), null = unlimited |
| `tiers[].fee`   | Number         | Delivery fee amount                              |
| `tiers[].label` | String         | Display label                                    |
| `freeThreshold` | Number         | Cart value for free delivery (for UI display)    |

### Setting Up

1. Go to **Settings → Custom data → Metafields for store**
2. Create metafield: Namespace `custom`, Key `delivery_tiers`, Type `JSON`
3. Go to **Settings → General**
4. Scroll to **Metafields** section
5. Add the JSON value above

### How It Works

The system finds the first tier where `cartTotal >= tier.min && cartTotal <= tier.max`. Order tiers from lowest to highest min value.

---

## Blackout Dates

Prevent orders on specific dates at the product level.

### Setting Up

1. Edit a product
2. Scroll to **Metafields** section
3. Find `custom.blackout_dates`
4. Enter dates in one of these formats:
   - **JSON array**: `["2024-12-25", "2024-12-26", "2025-01-01"]`
   - **Comma-separated**: `2024-12-25, 2024-12-26, 2025-01-01`
   - **Newline-separated**:
     ```
     2024-12-25
     2024-12-26
     2025-01-01
     ```

### How It Works

When a customer selects a date in checkout:

- If date matches any product's blackout date, that product is flagged
- Customer sees a warning
- Checkout is blocked until conflicting products are removed

---

## Add-on Products

Attach paid or free add-ons to main products.

### Setting Up Paid Add-ons

1. Create add-on products in Shopify
2. Edit the main product
3. Go to **Metafields** section
4. Find `custom.add_on_products`
5. Select the add-on product variants

### Setting Up Complimentary Add-ons

1. Create free add-on products
2. Edit the main product
3. Go to **Metafields** section
4. Find `custom.complimentary_add_on`
5. Select the free add-on variants

### How It Works

Add-ons appear on the product page as optional selections. When added to cart:

- Paid add-ons use standard cart logic
- Complimentary add-ons are automatically added at $0
- Both are linked to the parent product via `_bundle_id` cart attribute

---

## Testing Your Setup

After configuring everything:

1. **Run development server**: `pnpm dev`
2. **Check homepage**: Verify featured collection loads
3. **Test product page**: Check categories, add-ons, blackout dates
4. **Test checkout flow**: Pickup/delivery selection, time slots
5. **Check seasonal events**: Create test event and verify visibility
6. **Test store banners**: Create banner and verify display

## Troubleshooting

### Products not appearing in categories

- Check product has correct category tag (`seasonal`, `featured`, `standard`, `limited`, or `accessories`)
- Verify `custom_type` metafield if using custom product type

### Fresh products showing wrong availability

- Check `fresh` tag is present (not `filter:fresh`)
- Verify `freshRoastDays` in `orderDefaults.ts` matches your schedule
- Check cutoff times are correct for your timezone

### Delivery fees not calculating

- Verify `custom.delivery_tiers` metafield is set
- Check JSON format is valid
- Ensure tiers cover all cart value ranges (0 to unlimited)

### Anchor products not working

- Verify product handles match `site.ts` configuration
- Ensure pickup variant ID is correctly set
- Check products are published but not on any sales channels

---

## Summary Checklist

- [ ] Created shop metafields: `delivery_tiers`, `homepage_collection`
- [ ] Created product metafields: `blackout_dates`, `short_description`, `add_on_products`, `complimentary_add_on`, `custom_type`
- [ ] Created article metafields: `subtitle`, `hero_image_caption`, `author_bio`, `reading_time_minutes`
- [ ] Created metaobject types: `date_rule`, `seasonal_event`, `banner`, `products_info_banner`
- [ ] Created anchor products: `pick-up` and `delivery`
- [ ] Set up footer menu with handle `footer`
- [ ] Created blogs: `general`, `faq`, `happenings`
- [ ] Configured `site.ts` with correct variant IDs and settings
- [ ] Set up delivery tiers JSON in shop metafield
- [ ] Tagged products with appropriate category and fresh tags
