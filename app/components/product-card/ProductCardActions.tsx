import {useState} from 'react';
import {Button, buttonVariants} from '~/components/ui/button';
import {AddToCartButton} from '~/components/AddToCartButton';
import {QuickAddModal} from '~/components/quick-add-modal';
import {Calendar, SettingsIcon, Plus} from '~/components/icons/lucide';
import {useEnsureOrderSelection} from '~/hooks/useEnsureOrderSelection';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';
import {
  formatDisplayDateWithWeekday,
  parseDateOnlyUtc,
} from '~/lib/utils/dateFormatting';
import {cn} from '~/lib/utils';
import type {ProductExperiencePreset} from '~/lib/productExperience';
import type {MenuProductFragment} from 'storefrontapi.generated';
import type {MappedProductOptions} from '@shopify/hydrogen';

type MenuProductVariant = NonNullable<
  MenuProductFragment['selectedOrFirstAvailableVariant']
>;

type EnrichedProduct = MenuProductFragment & {
  preset: ProductExperiencePreset;
};

interface ProductCardActionsProps {
  variant: MenuProductVariant | null;
  isSelectionCompatible: boolean;
  requiresQuickAdd: boolean;
  product: EnrichedProduct;
  productOptions: MappedProductOptions[];
  nextAvailableDate?: string | null;
  selectedDate?: string | null;
}

export function ProductCardActions({
  variant,
  isSelectionCompatible,
  requiresQuickAdd,
  product,
  productOptions,
  nextAvailableDate,
  selectedDate,
}: ProductCardActionsProps) {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const ensureSelectionComplete = useEnsureOrderSelection();
  const {openDetailsModal} = useOrderSelectionUI();

  const isVariantAvailable = variant?.availableForSale ?? false;

  if (!variant || !isVariantAvailable) {
    return (
      <Button
        disabled
        size="sm"
        aria-label={`${product.title} is sold out`}
        className="w-full"
      >
        Sold out
      </Button>
    );
  }

  if (!isSelectionCompatible) {
    const selectedDateLabel = selectedDate
      ? formatDisplayDateWithWeekday(parseDateOnlyUtc(selectedDate))
      : null;
    const nextSlotLabel = nextAvailableDate
      ? formatDisplayDateWithWeekday(parseDateOnlyUtc(nextAvailableDate))
      : null;
    const showDateLabel = selectedDateLabel || nextSlotLabel;

    return (
      <div className="w-full space-y-2.5">
        {showDateLabel && (
          <p className="text-[11px] font-medium leading-snug text-red-700/80">
            {selectedDateLabel
              ? `Unavailable on ${selectedDateLabel}`
              : `Next available: ${nextSlotLabel}`}
          </p>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            openDetailsModal();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.stopPropagation();
            }
          }}
          aria-label={`Change delivery date for ${product.title}`}
          className="w-full border-primary/20 bg-primary/5 text-primary transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/10 hover:shadow-sm"
        >
          <Calendar aria-hidden="true" className="h-4 w-4" />
          Change Dates
        </Button>
      </div>
    );
  }

  if (requiresQuickAdd) {
    return (
      <>
        <Button
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            ensureSelectionComplete(() => {
              setIsQuickAddOpen(true);
            });
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.stopPropagation();
            }
          }}
          aria-label={`Customize ${product.title}`}
          className="w-full"
        >
          <SettingsIcon aria-hidden="true" className="h-4 w-4" />
          Select options
        </Button>
        <QuickAddModal
          isOpen={isQuickAddOpen}
          onClose={() => setIsQuickAddOpen(false)}
          product={product}
          productOptions={productOptions}
          selectedVariant={variant ?? product.selectedOrFirstAvailableVariant}
        />
      </>
    );
  }

  return (
    <AddToCartButton
      className={cn(buttonVariants({size: 'sm'}), 'w-full')}
      lines={[
        {
          merchandiseId: variant.id,
          quantity: 1,
          selectedVariant: {
            id: variant.id,
            title: variant.title,
            price: variant.price,
            product: variant.product ?? {
              id: product.id,
              title: product.title,
              handle: product.handle,
              vendor: product.vendor,
            },
          },
        },
      ]}
    >
      <Plus aria-hidden="true" className="h-4 w-4" />
      Add to order
    </AddToCartButton>
  );
}
