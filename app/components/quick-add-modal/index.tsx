import {useEffect, useState, useCallback, useMemo, useRef} from 'react';
import type {MappedProductOptions} from '@shopify/hydrogen';
import type {ProductVariantComponent} from '@shopify/hydrogen/storefront-api-types';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {cn} from '~/lib/utils';
import {X} from '~/components/icons/lucide';
import {AddToCartButton} from '~/components/AddToCartButton';
import {ProductPrice} from '~/components/ProductPrice';
import {useOrderAttention} from '~/components/OrderAttentionProvider';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import {Button, buttonVariants} from '~/components/ui/button';
import {VariantSelector} from './VariantSelector';
import type {VariantSelectParams} from './types';
import type {MenuProductFragment} from 'storefrontapi.generated';
import {
  AddOnsPanel,
  ComplimentaryAddonsSection,
} from '~/components/product-addons';
import type {
  AddOnCartLineInput,
  AddonVariantRef,
  ComplimentaryAddon,
} from '~/components/product-addons/types';
import {PurchaseQuantitySelector} from '~/components/quantity/PurchaseQuantitySelector';
import {buildComplimentaryCartLines} from '~/hooks/useAddOns';
import {BUNDLE_ID_ATTRIBUTE_KEY} from '~/lib/cart-groups';
import {QuickAddImageGallery} from './QuickAddImageGallery';
import {BundledVariants} from '~/components/BundledVariants';

// Product type alias - MenuProductFragment now includes addonProducts from the GraphQL fragment
type QuickAddProduct = MenuProductFragment;
type QuickAddVariant = NonNullable<
  MenuProductFragment['selectedOrFirstAvailableVariant']
>;

const EMPTY_ADDON_VARIANTS: AddonVariantRef[] = [];

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: QuickAddProduct;
  productOptions?: MappedProductOptions[];
  selectedVariant?: MenuProductFragment['selectedOrFirstAvailableVariant'];
}

export function QuickAddModal({
  isOpen,
  onClose,
  product,
  productOptions,
  selectedVariant,
}: QuickAddModalProps): JSX.Element {
  const {clearAttention} = useOrderAttention();

  const candidateVariants = useMemo(() => {
    const variants: QuickAddVariant[] = [];
    const seenIds = new Set<string>();

    const addVariant = (
      variant?: MenuProductFragment['selectedOrFirstAvailableVariant'] | null,
    ) => {
      if (!variant?.id || seenIds.has(variant.id)) return;
      seenIds.add(variant.id);
      variants.push(variant as QuickAddVariant);
    };

    addVariant(selectedVariant ?? null);
    addVariant(product.selectedOrFirstAvailableVariant ?? null);
    product.adjacentVariants?.forEach(addVariant);
    productOptions?.forEach((option) => {
      option.optionValues?.forEach((value) => {
        addVariant(value.variant ?? value.firstSelectableVariant ?? null);
      });
    });

    return variants;
  }, [
    product.adjacentVariants,
    product.selectedOrFirstAvailableVariant,
    productOptions,
    selectedVariant,
  ]);

  const preferredVariant = useMemo(() => {
    if (selectedVariant?.availableForSale) return selectedVariant;
    const availableVariant = candidateVariants.find(
      (variant) => variant.availableForSale,
    );
    return (
      availableVariant ??
      selectedVariant ??
      product.selectedOrFirstAvailableVariant ??
      candidateVariants[0] ??
      null
    );
  }, [
    candidateVariants,
    product.selectedOrFirstAvailableVariant,
    selectedVariant,
  ]);
  const [selectedVariantState, setSelectedVariantState] = useState(
    preferredVariant ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [addonsTotalPrice, setAddonsTotalPrice] = useState(0);
  const [addonCartLines, setAddonCartLines] = useState<AddOnCartLineInput[]>(
    [],
  );
  const bundleIdRef = useRef('');
  if (isOpen && !bundleIdRef.current) {
    bundleIdRef.current = Math.random().toString(36).substring(2, 7);
  }
  const bundleId = bundleIdRef.current;

  // Add-ons integration
  const addonVariants = useMemo(
    () =>
      (product.addonProducts?.references?.nodes ??
        EMPTY_ADDON_VARIANTS) as AddonVariantRef[],
    [product.addonProducts?.references?.nodes],
  );

  const complimentaryVariants = useMemo(
    () =>
      (product.complimentaryAddons?.references?.nodes ??
        []) as ComplimentaryAddon[],
    [product.complimentaryAddons?.references?.nodes],
  );

  const bundledVariants = useMemo(() => {
    if (!selectedVariantState?.requiresComponents) return [];
    return (selectedVariantState.components?.nodes ?? []) as
      | ProductVariantComponent[]
      | [];
  }, [selectedVariantState]);

  /**
   * Build complimentary add-on cart lines with native parent relationship.
   * Uses Storefront API 2025-10 nested cart lines - children are auto-removed with parent.
   */
  const complimentaryCartLines = useMemo(() => {
    if (!selectedVariantState || bundledVariants.length > 0) return [];
    return buildComplimentaryCartLines(
      complimentaryVariants,
      selectedVariantState.id,
      quantity,
      bundleId,
    );
  }, [
    complimentaryVariants,
    quantity,
    selectedVariantState,
    bundleId,
    bundledVariants.length,
  ]);

  // Calculate total price
  const totalProductPrice = Number(selectedVariantState?.price?.amount ?? 0);
  const isSelectedAvailable = selectedVariantState?.availableForSale ?? false;
  useEffect(() => {
    if (bundledVariants.length > 0) {
      setAddonsTotalPrice(0);
      setAddonCartLines([]);
    }
  }, [bundledVariants.length]);
  // Update internal state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedVariantState(preferredVariant ?? null);
      setQuantity(1);
      setAddonsTotalPrice(0);
      setAddonCartLines([]);
      // Reset bundleId for new modal session
      bundleIdRef.current = Math.random().toString(36).substring(2, 7);
    } else {
      // Clear bundleId when modal closes
      bundleIdRef.current = '';
    }
  }, [isOpen, preferredVariant]);

  /**
   * Variant Selection Strategy: Internal State
   *
   * QuickAddModal uses internal state-based variant selection because:
   * - Modal-scoped interaction (no URL state needed)
   * - Faster state updates (no navigation overhead)
   * - No URL pollution for temporary selections
   *
   * This differs from ProductForm which uses URL-based selection for:
   * - Deep linking support
   * - Browser back/forward navigation
   * - Shareable product state
   */
  const findVariantByOptions = useCallback(
    (
      targetOptions: Array<{name: string; value: string}>,
    ): MenuProductFragment['adjacentVariants'][number] | null => {
      if (!product.adjacentVariants) return null;

      // Search all variants for exact match of all target options
      return (
        product.adjacentVariants.find((variant) =>
          targetOptions.every((target) =>
            variant.selectedOptions.some(
              (opt) => opt.name === target.name && opt.value === target.value,
            ),
          ),
        ) ?? null
      );
    },
    [product.adjacentVariants],
  );

  const handleVariantSelect = useCallback(
    ({
      optionName,
      valueName,
      isSelected,
      isAvailable,
      fallbackVariant,
    }: VariantSelectParams): void => {
      if (isSelected || !isAvailable) return;

      if (!selectedVariantState) return;

      // Build new option combination
      const newOptions = selectedVariantState.selectedOptions.map((opt) =>
        opt.name === optionName ? {name: optionName, value: valueName} : opt,
      );

      const targetVariant = findVariantByOptions(newOptions) ?? fallbackVariant;

      if (!targetVariant) return;

      setSelectedVariantState(targetVariant);
    },
    [findVariantByOptions, selectedVariantState],
  );

  useEffect(() => {
    if (isOpen) {
      clearAttention();
    }
  }, [isOpen, clearAttention]);

  const totalPrice =
    totalProductPrice * quantity +
    (bundledVariants.length > 0 ? 0 : addonsTotalPrice);
  const cartLines = selectedVariantState
    ? [
        {
          merchandiseId: selectedVariantState.id,
          quantity,
          selectedVariant: selectedVariantState,
          attributes:
            bundledVariants.length > 0
              ? []
              : [{key: BUNDLE_ID_ATTRIBUTE_KEY, value: bundleId}],
        },
        ...(bundledVariants.length > 0 ? [] : complimentaryCartLines),
        ...(bundledVariants.length > 0 ? [] : addonCartLines),
      ]
    : [];
  const shortDescription = product.shortDescription?.value?.trim();

  const handleAddOnsChange = useCallback(
    (nextTotal: number, nextLines: AddOnCartLineInput[]) => {
      setAddonsTotalPrice(nextTotal);
      setAddonCartLines(nextLines);
    },
    [],
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 border-0 overflow-hidden rounded-lg md:max-h-[90vh] flex flex-col [&>button:last-child]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>{product.title}</DialogTitle>
          <DialogDescription>
            Select product options, then activate Add to order. Press Escape or
            the close button to dismiss.
          </DialogDescription>
        </DialogHeader>

        <div className="relative h-56 w-full sm:h-64 md:h-80 shrink-0 [@media(max-height:720px)]:h-50 [@media(max-height:720px)]:sm:h-56">
          <QuickAddImageGallery
            images={product.images?.nodes}
            productTitle={product.title}
            featuredImage={product.featuredImage}
          />

          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 z-10 h-8 w-8 rounded-full bg-background/90 shadow-md backdrop-blur-sm hover:bg-background"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogClose>
        </div>

        <div className="max-h-[52vh] overflow-y-auto space-y-5 bg-background px-5 py-5 md:max-h-[56vh]">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-foreground md:text-lg">
              {product.title}
            </h2>
            <ProductPrice
              price={selectedVariantState?.price}
              compareAtPrice={selectedVariantState?.compareAtPrice}
            />
            {shortDescription ? (
              <p className="text-sm text-muted-foreground/60 line-clamp-2">
                {shortDescription}
              </p>
            ) : null}
          </div>

          {productOptions && productOptions.length > 0 && (
            <VariantSelector
              productOptions={productOptions}
              currentSelectedVariant={selectedVariantState}
              onVariantSelect={handleVariantSelect}
            />
          )}

          {bundledVariants.length > 0 && (
            <BundledVariants
              variants={bundledVariants}
              className="pt-1"
              title="Bundle items"
            />
          )}

          {selectedVariantState && (
            <div role="status" aria-live="polite" className="sr-only">
              {selectedVariantState.title} selected. Price:{' '}
              {selectedVariantState.price?.amount}{' '}
              {selectedVariantState.price?.currencyCode}.
              {!selectedVariantState.availableForSale && ' Out of stock.'}
            </div>
          )}

          {bundledVariants.length === 0 && (
            <>
              <ComplimentaryAddonsSection
                variants={complimentaryVariants}
                defaultCollapsed
              />

              <AddOnsPanel
                variants={addonVariants}
                parentMerchandiseId={selectedVariantState?.id ?? ''}
                bundleId={bundleId}
                mainQuantity={quantity}
                defaultCollapsed
              >
                {({addonsTotalPrice, addonCartLines}) => (
                  <AddOnsSync
                    addonsTotalPrice={addonsTotalPrice}
                    addonCartLines={addonCartLines}
                    onChange={handleAddOnsChange}
                  />
                )}
              </AddOnsPanel>
            </>
          )}
        </div>

        <div className="border-t border-border/60 bg-background px-4 py-2 shadow-[0_-6px_16px_rgba(0,0,0,0.08)]">
          <div className="flex w-full items-center gap-4 [&_form]:flex-1">
            <PurchaseQuantitySelector
              value={quantity}
              onChange={setQuantity}
              disabled={!isSelectedAvailable}
              label={null}
              className="shrink-0"
            />
            <AddToCartButton
              lines={cartLines}
              className={cn(
                buttonVariants({size: 'lg'}),
                'w-full font-semibold whitespace-nowrap disabled:opacity-70 disabled:bg-primary/80 disabled:text-primary-foreground/90',
              )}
              disabled={!isSelectedAvailable}
              onSuccess={onClose}
            >
              {isSelectedAvailable ? (
                <>
                  Add to order •{' '}
                  <MoneyDisplay
                    data={{
                      amount: totalPrice.toFixed(2),
                      currencyCode:
                        selectedVariantState?.price?.currencyCode ?? 'SGD',
                    }}
                  />
                </>
              ) : (
                'Sold out'
              )}
            </AddToCartButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddOnsSync({
  addonsTotalPrice,
  addonCartLines,
  onChange,
}: {
  addonsTotalPrice: number;
  addonCartLines: AddOnCartLineInput[];
  onChange: (nextTotal: number, nextLines: AddOnCartLineInput[]) => void;
}) {
  useEffect(() => {
    onChange(addonsTotalPrice, addonCartLines);
  }, [addonsTotalPrice, addonCartLines, onChange]);

  return null;
}
