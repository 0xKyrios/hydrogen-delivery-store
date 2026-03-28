import type {ReactNode} from 'react';
import {type MappedProductOptions} from '@shopify/hydrogen';
import {ToggleGroup, ToggleGroupItem} from '~/components/ui/toggle-group';
import {ProductOptionLabel} from '~/components/ProductOptionLabel';
import {cn} from '~/lib/utils';

type ProductOptionValue = MappedProductOptions['optionValues'][number];

type ProductOptionSelectorProps = {
  productOptions: MappedProductOptions[];
  getSelectedValue: (optionName: string) => string | undefined;
  onValueChange?: (optionName: string, value: string) => void;
  renderOption?: (params: {
    optionName: string;
    value: ProductOptionValue;
    selectedValue?: string;
  }) => ReactNode | undefined;
  toggleVariant?: 'quickAdd' | 'productOption';
  toggleSize?: 'productOption' | 'lg';
  groupClassName?: string;
  optionClassName?: string;
  className?: string;
};

export function ProductOptionSelector({
  productOptions,
  getSelectedValue,
  onValueChange,
  renderOption,
  toggleVariant = 'quickAdd',
  toggleSize,
  groupClassName,
  optionClassName,
  className,
}: ProductOptionSelectorProps) {
  if (!productOptions || productOptions.length === 0) {
    return null;
  }

  const visibleOptions = productOptions.filter(
    (option) => option.optionValues.length > 1,
  );

  if (visibleOptions.length === 0) {
    return null;
  }

  return (
    <div className={cn('space-y-0', className)}>
      {visibleOptions.map((option, index) => {
        const selectedValue = getSelectedValue(option.name);
        const isLast = index === visibleOptions.length - 1;

        const legendId = `${option.name}-legend`;

        return (
          <fieldset
            key={option.name}
            className={cn('m-0 border-0 p-0', !isLast && 'pb-4 md:pb-5')}
          >
            <legend
              id={legendId}
              className="text-xs font-semibold text-foreground/70 mb-2"
            >
              {option.name}
            </legend>
            <ToggleGroup
              type="single"
              value={selectedValue ?? ''}
              onValueChange={
                onValueChange
                  ? (value) => {
                      if (!value) return;
                      onValueChange(option.name, value);
                    }
                  : undefined
              }
              className={cn('flex flex-wrap gap-3 md:gap-3.5', groupClassName)}
              aria-labelledby={legendId}
            >
              {option.optionValues.map((value) => {
                const customNode = renderOption?.({
                  optionName: option.name,
                  value,
                  selectedValue,
                });

                if (customNode !== undefined) {
                  return customNode;
                }

                const available =
                  'available' in value ? Boolean(value.available) : true;
                const exists = 'exists' in value ? Boolean(value.exists) : true;
                const isDisabled = !available || !exists;

                return (
                  <ToggleGroupItem
                    key={`${option.name}-${value.name}`}
                    value={value.name}
                    variant={toggleVariant}
                    size={toggleSize}
                    disabled={isDisabled}
                    className={cn(
                      'disabled:opacity-50 disabled:cursor-not-allowed',
                      optionClassName,
                    )}
                  >
                    <ProductOptionLabel
                      swatch={value.swatch}
                      name={value.name}
                    />
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          </fieldset>
        );
      })}
    </div>
  );
}
