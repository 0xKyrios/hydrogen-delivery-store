import {Suspense} from 'react';
import {NavLink, Await, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import {Menu, ShoppingCart, X} from '~/components/icons/lucide';
import type {
  CartApiQueryFragment,
  HeaderQuery,
  NavFeaturedArticleFragment,
} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Button} from '~/components/ui/button';
import {DesktopNavigation} from './DesktopNavigation';
import {MobileNavigation} from './MobileNavigation';
import {useHeaderState} from '~/hooks/useHeaderState';
import {OrderSelectionCells} from './order-flow/OrderSelectionCells';
import {useAnalytics as useTrackingAnalytics} from '~/hooks/useAnalytics';
import {cn} from '~/lib/utils';
import {isChildLine, isAnchorLine} from '~/lib/cart-groups';
import {isAddonTag} from '~/lib/utils/tagUtils';
import {SITE} from '~/lib/config/site';

interface Banner {
  id: string;
  message: {value: string};
}

interface HeaderProps {
  header: HeaderQuery;
  featuredHappenings: NavFeaturedArticleFragment[];
  transparentMode?: boolean;
  banners?: Banner[];
  cart?: Promise<CartApiQueryFragment | null>;
}

export function Header({
  header,
  featuredHappenings,
  transparentMode = false,
  banners = [],
  cart,
}: HeaderProps) {
  const {shop} = header;
  const headerState = useHeaderState({transparentMode});

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
      >
        Skip to main content
      </a>
      <div className={headerState.headerClasses}>
        {/* Announcement Banner - inside header container for proper positioning */}
        {banners.length > 0 && (
          <div
            className={cn(
              'w-full px-4 py-1.5 text-center text-xs leading-tight transition-colors sm:px-5 sm:py-2 sm:text-sm',
              headerState.isLightMode
                ? 'bg-primary/90 text-white'
                : 'bg-primary text-white',
            )}
          >
            {banners.map((banner) => (
              <div
                key={banner.id}
                dangerouslySetInnerHTML={{__html: banner.message.value}}
              />
            ))}
          </div>
        )}
        <header role="banner">
          <nav className="relative" aria-label="Main navigation">
            <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
              {/* Mobile Header */}
              <div className="flex h-15 items-center md:hidden">
                <div className="flex flex-1 justify-start">
                  <MobileMenuButton headerState={headerState} />
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <LogoLink
                    shopName={shop.name}
                    isLightMode={headerState.isLightMode}
                  />
                </div>

                <div className="flex flex-1 justify-end">
                  <CartToggle
                    isLightMode={headerState.isLightMode}
                    cart={cart}
                  />
                </div>
              </div>

              {/* Desktop Header */}
              <div className="relative hidden md:flex md:h-20 md:items-center md:gap-6 lg:gap-8 xl:gap-10">
                <div className="flex flex-1 items-center justify-start shrink-0">
                  <LogoLink
                    shopName={shop.name}
                    isLightMode={headerState.isLightMode}
                  />
                </div>

                {/* Centered navigation */}
                <div className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 transform items-center md:flex xl:static xl:translate-x-0 xl:flex-1 xl:justify-center">
                  <div className="pointer-events-auto">
                    <DesktopNavigation
                      featuredHappenings={featuredHappenings}
                      isLightMode={headerState.isLightMode}
                    />
                  </div>
                </div>

                <div className="flex flex-1 items-center justify-end gap-4">
                  <div
                    className={cn(
                      'hidden xl:flex xl:items-center xl:justify-end transition-opacity duration-150',
                      headerState.isLightMode
                        ? 'opacity-0 pointer-events-none'
                        : 'opacity-100',
                    )}
                  >
                    <OrderSelectionCells />
                  </div>
                  <CartToggle
                    isLightMode={headerState.isLightMode}
                    cart={cart}
                  />
                </div>
              </div>
            </div>
          </nav>
        </header>

        {/* Mobile/Tablet Order Selector - inside sticky header stack */}
        <div
          className={cn(
            'xl:hidden border-t border-border transition-opacity duration-150',
            headerState.isLightMode
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100',
          )}
        >
          <OrderSelectionCells />
        </div>

        <MobileNavigation
          featuredHappenings={featuredHappenings}
          isOpen={headerState.isMobileMenuOpen}
          onClose={headerState.closeMobileMenu}
        />
      </div>
    </>
  );
}

interface MobileMenuButtonProps {
  headerState: ReturnType<typeof useHeaderState>;
}

function MobileMenuButton({headerState}: MobileMenuButtonProps) {
  return (
    <Button
      ref={headerState.mobileMenuButtonRef}
      variant="default"
      size="icon"
      onClick={headerState.toggleMobileMenu}
      className={cn(
        'h-11 w-11 border transition-colors',
        headerState.isLightMode
          ? 'bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border-white/20'
          : 'bg-white text-foreground hover:bg-gray-100 border-gray-200',
      )}
      aria-label={headerState.isMobileMenuOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={headerState.isMobileMenuOpen}
      aria-controls="mobile-menu"
    >
      {headerState.isMobileMenuOpen ? (
        <X className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Menu className="h-5 w-5" aria-hidden="true" />
      )}
    </Button>
  );
}

function CartToggle({
  cart,
  isLightMode = false,
}: {
  cart?: Promise<CartApiQueryFragment | null>;
  isLightMode?: boolean;
}) {
  const {open} = useAside();
  const {publish, shop, cart: analyticsCart, prevCart} = useAnalytics();

  // Fallback handler for loading/error states (no GTM tracking since we don't have cart data)
  const handleFallbackOpen = () => {
    open('cart');
    publish('cart_viewed', {
      cart: analyticsCart,
      prevCart,
      shop,
      url: typeof window !== 'undefined' ? window.location.href : '',
    } as CartViewPayload);
  };

  return (
    <Suspense
      fallback={
        <CartBadge
          count={null}
          isLightMode={isLightMode}
          onOpen={handleFallbackOpen}
        />
      }
    >
      <Await
        resolve={cart}
        errorElement={
          <CartBadge
            count={0}
            isLightMode={isLightMode}
            onOpen={handleFallbackOpen}
          />
        }
      >
        <CartBanner isLightMode={isLightMode} />
      </Await>
    </Suspense>
  );
}

function CartBadge({
  count,
  isLightMode = false,
  onOpen,
}: {
  count: number | null;
  isLightMode?: boolean;
  onOpen: () => void;
}) {
  return (
    <Button
      variant="default"
      size="icon"
      className={cn(
        'relative h-11 w-11 border transition-colors',
        isLightMode
          ? 'bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border-white/20'
          : 'bg-white text-foreground hover:bg-gray-100 border-gray-200',
      )}
      onClick={onOpen}
      aria-label={
        count === null
          ? 'Open order'
          : `Open order, ${count} item${count === 1 ? '' : 's'}`
      }
    >
      <ShoppingCart className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
      {count && count > 0 ? (
        <span
          className={cn(
            'absolute -right-1 -top-1 md:-right-2 md:-top-2 inline-flex h-4 min-w-[1rem] md:h-5 md:min-w-[1.25rem] items-center justify-center rounded-full px-1 text-[10px] md:text-xs font-semibold',
            isLightMode
              ? 'bg-white text-foreground'
              : 'bg-primary text-primary-foreground',
          )}
        >
          {count}
        </span>
      ) : null}
    </Button>
  );
}

function CartBanner({isLightMode = false}: {isLightMode?: boolean}) {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  const {open} = useAside();
  const {publish, shop, cart: analyticsCart, prevCart} = useAnalytics();
  const {trackViewCart} = useTrackingAnalytics();
  const mainItemCount =
    cart?.lines?.nodes?.reduce((total, line) => {
      if (!line || isHiddenCartLine(line) || isChildLine(line)) return total;
      return total + (line.quantity ?? 0);
    }, 0) ?? 0;

  const handleOpen = () => {
    open('cart');
    publish('cart_viewed', {
      cart: analyticsCart,
      prevCart,
      shop,
      url: typeof window !== 'undefined' ? window.location.href : '',
    } as CartViewPayload);
    if (cart) {
      trackViewCart(cart);
    }
  };

  return (
    <CartBadge
      count={mainItemCount}
      isLightMode={isLightMode}
      onOpen={handleOpen}
    />
  );
}

/**
 * Checks if a cart line should be hidden from the badge count.
 * Hidden lines include: anchors (delivery method markers) and
 * legacy tag-based add-ons.
 *
 * Note: Child lines (nested add-ons) are excluded separately via isChildLine
 * to keep concerns clear - this function handles non-structural hiding rules.
 */
function isHiddenCartLine(line: any): boolean {
  if (!line) return false;
  if (isAnchorLine(line)) return true;

  const tags = line.merchandise?.product?.tags ?? [];
  return tags.some(isAddonTag);
}

interface LogoLinkProps {
  shopName: string;
  isLightMode?: boolean;
}

function LogoLink({shopName, isLightMode = false}: LogoLinkProps) {
  return (
    <NavLink
      prefetch="intent"
      to="/"
      end
      className="inline-flex items-center rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <img
        src={SITE.logos.horizontal}
        alt={shopName}
        width={175}
        height={70}
        className={cn(
          'h-10 w-auto md:h-14 transition-all',
          isLightMode && 'brightness-0 invert', // Makes logo white in light mode
        )}
        loading="eager"
      />
    </NavLink>
  );
}
