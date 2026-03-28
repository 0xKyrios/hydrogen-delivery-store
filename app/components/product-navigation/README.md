# ProductNavigation Components

A responsive navigation system for product pages with desktop sidebar and mobile bottom chips.

## Usage

```tsx
import {
  ProductNavigation,
  NAVIGATION_ITEMS,
} from '~/components/product-navigation';

export default function ProductsPage() {
  return (
    <div className="flex gap-8">
      {/* Product Navigation */}
      <ProductNavigation items={NAVIGATION_ITEMS} />

      {/* Main Content */}
      <main className="flex-1 space-y-16">
        <section id="seasonal">
          <h2>Seasonal Products</h2>
          {/* Seasonal products grid */}
        </section>

        <section id="fresh">
          <h2>Fresh Products</h2>
          {/* Fresh products grid */}
        </section>

        <section id="frozen">
          <h2>Frozen Products</h2>
          {/* Frozen products grid */}
        </section>
      </main>
    </div>
  );
}
```

## Components

### ProductNavigation

Main wrapper component that handles responsive rendering between desktop and mobile.

### DesktopSidebar

- 200px width, sticky positioning
- Three navigation links with icons
- Active state highlighting
- Hidden on mobile (<1024px)

### MobileChips

- Fixed bottom positioning, 60px height
- Three equal-width chips
- Pill-shaped buttons with rounded corners
- Semi-transparent background with blur
- Hidden on desktop (≥1024px)

### useNavigationScroll

- Intersection Observer for scroll tracking
- Active state updates based on scroll position
- Smooth scroll functionality
- URL hash updates

## Styling

Uses existing Tailwind classes and the project's design tokens:

- Primary: amber tones (amber-100, amber-700)
- Neutral: gray tones (neutral-200, neutral-700)
- Responsive breakpoints: sm:640px, md:768px, lg:1024px

## Accessibility

- ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader friendly
