import {Fragment, useEffect, useRef, startTransition} from 'react';
import {useOptimisticCart} from '@shopify/hydrogen';
import {
  useFetcher,
  useLocation,
  useNavigate,
  useRevalidator,
} from 'react-router';
import {useAside} from '~/components/Aside';
import {CartLineItem, TreeSection, TreeItem} from '~/components/CartLineItem';
import {BundleLineComponent} from '~/components/BundleLineComponent';
import {CartSummary, type CheckoutActionData} from './CartSummary';
import {type CartValidationError} from '~/lib/types/order';
import {Button} from './ui/button';
import {Card, CardContent} from './ui/card';
import {UtensilsCrossed} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {useCartLayout} from '~/hooks/useCartLayout';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {
  groupCartLines,
  getMainLineFromGroup,
  getAddonLinesFromGroup,
  getComplimentaryLinesFromGroup,
  getBundleComponentLinesFromGroup,
  isAnchorLine,
  isComplimentaryAddonLine,
  type CartLineComponentData,
} from '~/lib/cart-groups';
import {toast} from 'sonner';
import {toastCart} from '~/lib/toast-messages';
import {
  isSoldOutWarning,
  isDeliveryFullWarning,
  type CartWarningInput,
} from '~/lib/utils/cartWarnings';

export type CartLayout = 'page' | 'aside' | 'modal';

/**
 * Helper to render addon price display (FREE for complimentary, price otherwise)
 */
function AddonPriceDisplay({
  addon,
  isComplimentary,
}: {
  addon: {cost?: {totalAmount?: unknown}};
  isComplimentary: boolean;
}): React.ReactNode {
  if (isComplimentary) {
    return <span className="font-medium text-emerald-600">FREE</span>;
  }
  return (
    <span className="text-muted-foreground">
      <MoneyDisplay data={addon.cost?.totalAmount as any} />
    </span>
  );
}

export type CartMainProps = {
  // Using any to handle Hydrogen's CartReturn which has minor type incompatibilities
  // with CartApiQueryFragment due to lineComponents on ComponentizableCartLine

  cart?: any;
  cartValidation?: CartValidationError | null;
  cleanupWarnings?: CartWarningInput[];
  layout: CartLayout;
};

export function CartMain({
  layout,
  cart: originalCart = null,
  cartValidation,
  cleanupWarnings,
}: CartMainProps) {
  const cart = useOptimisticCart(originalCart);
  const {isMobile} = useCartLayout(layout);
  const checkoutFetcher = useFetcher<CheckoutActionData>();
  const revalidator = useRevalidator();
  const location = useLocation();
  const isCartPage = location.pathname === '/cart';
  const lastProcessedCheckoutWarningsRef = useRef<string | null>(null);
  const lastProcessedCleanupWarningsRef = useRef<string | null>(null);

  // Filter out lines with quantity=0 (zombie lines from out-of-stock items)
  // and anchor items (hidden fulfillment method products)
  const validCartLines = (cart?.lines?.nodes ?? []).filter(
    (line) => (line.quantity ?? 0) > 0 && !isAnchorLine(line),
  );
  const groupedLines = groupCartLines(validCartLines);
  const groupEntries = Array.from(groupedLines.entries());

  // Unified check: only consider valid lines (qty > 0)
  const hasValidItems = validCartLines.length > 0;

  // Handle warnings from checkout attempts
  useEffect(() => {
    const warnings = checkoutFetcher.data?.warnings;
    if (checkoutFetcher.state === 'idle' && warnings?.length) {
      const warningsKey = JSON.stringify(warnings);
      if (lastProcessedCheckoutWarningsRef.current === warningsKey) {
        return;
      }
      lastProcessedCheckoutWarningsRef.current = warningsKey;

      if (layout === 'aside' && isCartPage) {
        return;
      }

      const warning = warnings[0];
      if (isSoldOutWarning(warning)) {
        toastCart.outOfStock();
      } else if (isDeliveryFullWarning(warning)) {
        toastCart.deliveryFull();
      } else {
        const message = warning?.message;
        if (message) toast.error(message);
      }
      startTransition(() => {
        void revalidator.revalidate();
      });
    }
  }, [
    checkoutFetcher.state,
    checkoutFetcher.data,
    revalidator,
    layout,
    isCartPage,
  ]);

  // Handle cleanup warnings from initial load (server-side cleanup)
  // Skip aside layout on cart page to prevent duplicate toasts (page layout handles it)
  useEffect(() => {
    if (!cleanupWarnings?.length) return;

    const warningsKey = JSON.stringify(cleanupWarnings);
    if (lastProcessedCleanupWarningsRef.current === warningsKey) return;

    lastProcessedCleanupWarningsRef.current = warningsKey;

    if (layout === 'aside' && isCartPage) return;

    if (cleanupWarnings.some((w) => isDeliveryFullWarning(w))) {
      toastCart.deliveryFull();
    } else {
      toastCart.outOfStock();
    }
  }, [cleanupWarnings, isCartPage, layout]);

  return (
    <div
      className={cn(
        isMobile
          ? 'flex h-full flex-col'
          : 'mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8',
      )}
    >
      <CartEmpty hidden={hasValidItems} isMobile={isMobile} />

      {hasValidItems && (
        <div
          className={cn(
            isMobile
              ? 'flex flex-1 flex-col overflow-hidden'
              : 'grid gap-8 lg:grid-cols-[1fr_400px]',
          )}
        >
          {/* Cart Items */}
          <div
            className={cn(
              isMobile
                ? 'flex-1 overflow-y-auto overflow-x-hidden px-4 pt-0.5'
                : 'space-y-0',
            )}
          >
            <ul className="space-y-0 first:pt-0">
              {groupEntries.map(([groupId, lines], groupIndex) => {
                const mainLine = getMainLineFromGroup(lines);
                const addonLines = getAddonLinesFromGroup(lines);
                const complimentaryLines =
                  getComplimentaryLinesFromGroup(lines);
                const bundleComponentLines =
                  getBundleComponentLinesFromGroup(lines);
                const allLineIds = lines.map((line) => line.id);
                const isLastGroup = groupIndex === groupEntries.length - 1;
                // Check for parentRelationship-based bundle components (rarely used)
                const hasBundleComponents = bundleComponentLines.length > 0;
                // Check for native Shopify Bundles lineComponents (on ComponentizableCartLine)
                const nativeLineComponents =
                  (mainLine as {lineComponents?: CartLineComponentData[]})
                    ?.lineComponents ?? [];
                const hasNativeLineComponents = nativeLineComponents.length > 0;
                const isBundleGroup = Boolean(
                  mainLine?.merchandise?.requiresComponents,
                );
                const canShowAddons =
                  !isBundleGroup &&
                  !hasBundleComponents &&
                  !hasNativeLineComponents;
                const allAddonLines = canShowAddons
                  ? [...complimentaryLines, ...addonLines]
                  : [];
                const totalAddonCount = allAddonLines.length;
                const hasChildSections =
                  allAddonLines.length > 0 ||
                  hasBundleComponents ||
                  hasNativeLineComponents;

                return (
                  <Fragment key={groupId}>
                    {!isMobile ? (
                      <li className="list-none">
                        <Card className="overflow-hidden">
                          {mainLine && (
                            <div
                              className={cn(
                                'p-4 relative',
                                hasChildSections && 'pb-2',
                              )}
                            >
                              <CartLineItem
                                line={mainLine}
                                layout={layout}
                                groupLineIds={allLineIds}
                                groupLines={lines}
                                showSeparator={false}
                                noCard
                                as="div"
                              />
                            </div>
                          )}
                          {allAddonLines.length > 0 && (
                            <div className="pl-1 pr-4 pb-4">
                              <TreeSection
                                title="Add-Ons"
                                count={totalAddonCount}
                              >
                                {allAddonLines.map((addon) => (
                                  <TreeItem
                                    key={addon.id}
                                    title={
                                      addon.merchandise?.product?.title ?? ''
                                    }
                                    quantity={addon.quantity}
                                    price={
                                      <AddonPriceDisplay
                                        addon={addon}
                                        isComplimentary={isComplimentaryAddonLine(
                                          addon,
                                        )}
                                      />
                                    }
                                  />
                                ))}
                              </TreeSection>
                            </div>
                          )}
                          {hasBundleComponents && (
                            <div className="pl-1 pr-4 pb-4">
                              <TreeSection
                                title="Bundle items"
                                count={bundleComponentLines.length}
                              >
                                {bundleComponentLines.map((component) => (
                                  <TreeItem
                                    key={component.id}
                                    title={component.merchandise.product.title}
                                    variantTitle={component.merchandise.title}
                                    quantity={component.quantity}
                                  />
                                ))}
                              </TreeSection>
                            </div>
                          )}
                          {hasNativeLineComponents && (
                            <div className="pl-1 pr-4 pb-4">
                              <TreeSection
                                title="Bundle items"
                                count={nativeLineComponents.length}
                              >
                                {nativeLineComponents.map((component) => (
                                  <BundleLineComponent
                                    key={component.id}
                                    component={component}
                                  />
                                ))}
                              </TreeSection>
                            </div>
                          )}
                        </Card>
                      </li>
                    ) : (
                      <li className="list-none">
                        {mainLine && (
                          <CartLineItem
                            line={mainLine}
                            layout={layout}
                            groupLineIds={allLineIds}
                            groupLines={lines}
                            showSeparator={false}
                            as="div"
                          />
                        )}
                        {hasChildSections && (
                          <div className="relative ml-1 mt-1">
                            <ul className="list-none m-0 p-0">
                              {allAddonLines.length > 0 && (
                                <TreeSection
                                  title="Add-Ons"
                                  count={totalAddonCount}
                                >
                                  {allAddonLines.map((addon) => (
                                    <TreeItem
                                      key={addon.id}
                                      title={
                                        addon.merchandise?.product?.title ?? ''
                                      }
                                      quantity={addon.quantity}
                                      price={
                                        <AddonPriceDisplay
                                          addon={addon}
                                          isComplimentary={isComplimentaryAddonLine(
                                            addon,
                                          )}
                                        />
                                      }
                                    />
                                  ))}
                                </TreeSection>
                              )}
                              {hasBundleComponents && (
                                <TreeSection
                                  title="Bundle items"
                                  count={bundleComponentLines.length}
                                >
                                  {bundleComponentLines.map((component) => (
                                    <TreeItem
                                      key={component.id}
                                      title={
                                        component.merchandise.product.title
                                      }
                                      variantTitle={component.merchandise.title}
                                      quantity={component.quantity}
                                    />
                                  ))}
                                </TreeSection>
                              )}
                              {hasNativeLineComponents && (
                                <TreeSection
                                  title="Bundle items"
                                  count={nativeLineComponents.length}
                                >
                                  {nativeLineComponents.map((component) => (
                                    <BundleLineComponent
                                      key={component.id}
                                      component={component}
                                    />
                                  ))}
                                </TreeSection>
                              )}
                            </ul>
                          </div>
                        )}
                      </li>
                    )}
                    {!isLastGroup && (
                      <li className="list-none" aria-hidden="true">
                        <div
                          className={cn(
                            isMobile
                              ? 'my-3 border-t border-border/40'
                              : 'my-6',
                          )}
                        />
                      </li>
                    )}
                  </Fragment>
                );
              })}
            </ul>
          </div>

          {/* Cart Summary */}
          <div className={cn(isMobile ? 'mt-auto flex-shrink-0' : '')}>
            <CartSummary
              cart={cart}
              layout={layout}
              validationError={cartValidation}
              checkoutFetcher={checkoutFetcher}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function CartEmpty({
  hidden = false,
  isMobile,
}: {
  hidden: boolean;
  isMobile: boolean;
}) {
  const {close} = useAside();
  const navigate = useNavigate();

  const handleBrowseMenu = () => {
    close();
    void navigate('/products');
  };

  return (
    <div
      hidden={hidden}
      className={cn(
        'flex items-center justify-center',
        isMobile ? 'flex-1 p-8' : 'py-16',
      )}
    >
      <Card
        className={cn(
          'max-w-md',
          isMobile ? 'border-0 shadow-none' : 'border shadow-sm',
        )}
      >
        <CardContent
          className={cn(
            'flex flex-col items-center text-center',
            isMobile ? 'p-3' : 'p-12',
          )}
        >
          <div
            className={cn(
              'mb-4 rounded-full bg-accent/10',
              isMobile ? 'p-3' : 'p-4',
            )}
          >
            <UtensilsCrossed
              className={cn('text-accent', isMobile ? 'h-8 w-8' : 'h-12 w-12')}
            />
          </div>
          <h3
            className={cn(
              'font-sans font-semibold text-foreground',
              isMobile ? 'text-base' : 'text-xl',
            )}
          >
            Your order is empty
          </h3>
          <p
            className={cn(
              'font-sans mt-2 text-muted-foreground',
              isMobile ? 'text-sm' : 'text-base',
            )}
          >
            Ready to fill your plate? Browse our menu and start adding delicious
            items to your order.
          </p>
          <Button
            type="button"
            onClick={handleBrowseMenu}
            variant="default"
            size={isMobile ? 'default' : 'lg'}
            className="mt-6"
          >
            Browse Menu →
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
