import {Link, useNavigate} from 'react-router';
import {useMemo, useState} from 'react';
import {type MappedProductOptions} from '@shopify/hydrogen';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {AddToCartButton} from './AddToCartButton';
import type {ProductFragment} from 'storefrontapi.generated';
import type {ProductAvailability} from '~/lib/types/order';
import {ProductOptionLabel} from './ProductOptionLabel';
import {ToggleGroupItem} from './ui/toggle-group';
import {Button, buttonVariants} from '~/components/ui/button';
import {Calendar} from '~/components/icons/lucide';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';
import {cn} from '~/lib/utils';
import {
  AddOnsPanel,
  ComplimentaryAddonsSection,
} from '~/components/product-addons';
import type {
  AddonVariantRef,
  ComplimentaryAddon,
} from '~/components/product-addons/types';
import {ProductOptionSelector} from '~/components/ProductOptionSelector';
import {PurchaseQuantitySelector} from '~/components/quantity/PurchaseQuantitySelector';
import {buildComplimentaryCartLines} from '~/hooks/useAddOns';
import {BUNDLE_ID_ATTRIBUTE_KEY} from '~/lib/cart-groups';

type AddonCartLine = {
  merchandiseId: string;
  quantity: number;
  attributes: Array<{key: string; value: string}>;
};

export function ProductForm({
  productOptions,
  selectedVariant,
  availability,
  addonVariants = [],
  complimentaryVariants = [],
  isBundle = false,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
  availability?: ProductAvailability;
  addonVariants?: AddonVariantRef[];
  complimentaryVariants?: ComplimentaryAddon[];
  isBundle?: boolean;
}) {
  const navigate = useNavigate();
  const {openDetailsModal} = useOrderSelectionUI();

  const [quantity, setQuantity] = useState(1);
  const bundleId = useMemo(
    () => Math.random().toString(36).substring(2, 7),
    [],
  );

  const totalProductPrice = Number(selectedVariant?.price?.amount ?? 0);

  /**
   * Build complimentary add-on cart lines with native parent relationship.
   * Uses Storefront API 2025-10 nested cart lines - children are auto-removed with parent.
   */
  const complimentaryCartLines = useMemo(() => {
    if (!selectedVariant || isBundle) return [];
    return buildComplimentaryCartLines(
      complimentaryVariants,
      selectedVariant.id,
      quantity,
      bundleId,
    );
  }, [complimentaryVariants, quantity, selectedVariant, bundleId, isBundle]);

  const isSoldOut = !selectedVariant?.availableForSale;
  const isDateIncompatible = availability?.available === false;
  const isUnavailable = !selectedVariant || isSoldOut || isDateIncompatible;

  function renderActionButton(
    totalPrice: number,
    addonCartLines: AddonCartLine[],
  ): React.ReactNode {
    if (!selectedVariant || isSoldOut) {
      return (
        <Button
          disabled
          size="xl"
          className="w-full font-semibold disabled:opacity-70 bg-primary/80 text-primary-foreground/90"
        >
          Sold out
        </Button>
      );
    }

    if (isDateIncompatible) {
      return (
        <Button
          variant="outline"
          size="xl"
          onClick={() => openDetailsModal()}
          aria-label="Change delivery date"
          className="w-full border-primary/20 bg-primary/5 text-primary transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/10 hover:shadow-sm"
        >
          <Calendar aria-hidden="true" className="h-4 w-4" />
          Change Dates
        </Button>
      );
    }

    return (
      <AddToCartButton
        className={cn(buttonVariants({size: 'xl'}), 'w-full font-semibold')}
        disabled={isUnavailable}
        lines={[
          {
            merchandiseId: selectedVariant.id,
            quantity,
            selectedVariant,
            attributes: [
              {key: '_delivery_group', value: 'single'},
              ...(isBundle
                ? []
                : [{key: BUNDLE_ID_ATTRIBUTE_KEY, value: bundleId}]),
            ],
          },
          ...(isBundle ? [] : complimentaryCartLines),
          ...(isBundle ? [] : addonCartLines),
        ]}
      >
        {isBundle ? 'Add Bundle' : 'Add to Order'} •{' '}
        <MoneyDisplay
          data={{
            amount: totalPrice.toFixed(2),
            currencyCode: selectedVariant.price.currencyCode,
          }}
        />
      </AddToCartButton>
    );
  }

  return (
    <div className="w-full max-w-3xl space-y-5 md:space-y-6">
      <ProductOptionSelector
        productOptions={productOptions}
        getSelectedValue={(optionName) => {
          return productOptions
            .find((option) => option.name === optionName)
            ?.optionValues.find((value) => value.selected)?.name;
        }}
        toggleVariant="productOption"
        toggleSize="productOption"
        className="w-full"
        renderOption={({optionName, value}) => {
          // Hide free variants (used for complimentary add-ons)
          const variantPrice = Number(
            value.firstSelectableVariant?.price?.amount ?? 0,
          );
          if (variantPrice === 0) {
            return null;
          }

          const {
            name,
            handle,
            variantUriQuery,
            selected,
            available,
            exists,
            isDifferentProduct,
            swatch,
          } = value;

          if (isDifferentProduct) {
            return (
              <Link
                key={`${optionName}-${name}`}
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-2.5 py-1.5 text-[13px] font-medium shadow-sm hover:border-primary/60 md:px-3 md:py-2',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : '',
                  available ? 'opacity-100' : 'opacity-40',
                  exists ? '' : 'pointer-events-none',
                )}
                prefetch="intent"
                preventScrollReset
                replace
                to={`/products/${handle}?${variantUriQuery}`}
              >
                <ProductOptionLabel swatch={swatch} name={name} />
              </Link>
            );
          }

          return (
            <ToggleGroupItem
              key={`${optionName}-${name}`}
              value={name}
              variant="productOption"
              size="productOption"
              disabled={!exists}
              className={cn(available ? 'opacity-100' : 'opacity-40')}
              onClick={() => {
                /**
                 * Variant Selection Strategy: URL-based
                 *
                 * ProductForm uses URL params for variant selection to support:
                 * - Deep linking (shareable product URLs with variant selected)
                 * - Browser back/forward navigation
                 * - Persistent state across page refreshes
                 *
                 * This differs from QuickAddModal which uses internal state for
                 * modal-scoped interactions without URL pollution.
                 */
                if (!selected) {
                  void navigate(`?${variantUriQuery}`, {
                    replace: true,
                    preventScrollReset: true,
                  });
                }
              }}
            >
              <ProductOptionLabel swatch={swatch} name={name} />
            </ToggleGroupItem>
          );
        }}
      />

      {!isBundle && (
        <ComplimentaryAddonsSection variants={complimentaryVariants} />
      )}

      {isBundle ? (
        <div className="space-y-2 w-full [&_form]:w-full [&_form]:max-w-none">
          <div className="flex w-full items-center gap-4">
            <PurchaseQuantitySelector
              value={quantity}
              onChange={setQuantity}
              disabled={isUnavailable}
              label={null}
              className="shrink-0"
              size="lg"
            />
            <div className="flex-1 min-w-0">
              {renderActionButton(totalProductPrice * quantity, [])}
            </div>
          </div>
        </div>
      ) : (
        <AddOnsPanel
          variants={addonVariants}
          parentMerchandiseId={selectedVariant?.id ?? ''}
          bundleId={bundleId}
          mainQuantity={quantity}
        >
          {({addonsTotalPrice, addonCartLines}) => {
            const totalPrice = totalProductPrice * quantity + addonsTotalPrice;
            return (
              <div className="space-y-2 w-full [&_form]:w-full [&_form]:max-w-none">
                <div className="flex w-full items-center gap-4">
                  <PurchaseQuantitySelector
                    value={quantity}
                    onChange={setQuantity}
                    disabled={isUnavailable}
                    label={null}
                    className="shrink-0"
                    size="lg"
                  />
                  <div className="flex-1 min-w-0">
                    {renderActionButton(totalPrice, addonCartLines)}
                  </div>
                </div>
              </div>
            );
          }}
        </AddOnsPanel>
      )}
    </div>
  );
}
