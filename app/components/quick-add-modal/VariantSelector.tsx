import {useCallback} from 'react';
import {type MappedProductOptions} from '@shopify/hydrogen';
import {ProductOptionSelector} from '~/components/ProductOptionSelector';
import type {MenuProductFragment} from 'storefrontapi.generated';
import type {VariantSelectParams} from './types';

interface VariantSelectorProps {
  productOptions: MappedProductOptions[];
  onVariantSelect: (params: VariantSelectParams) => void;
  currentSelectedVariant: MenuProductFragment['selectedOrFirstAvailableVariant'];
}

export function VariantSelector({
  productOptions,
  onVariantSelect,
  currentSelectedVariant,
}: VariantSelectorProps): JSX.Element | null {
  const isOptionSelected = useCallback(
    (optionName: string, valueName: string): boolean => {
      return (
        currentSelectedVariant?.selectedOptions?.some(
          (opt) => opt.name === optionName && opt.value === valueName,
        ) || false
      );
    },
    [currentSelectedVariant],
  );

  const handleValueChange = useCallback(
    (optionName: string, value: string): void => {
      const option = productOptions.find((opt) => opt.name === optionName);
      const optionValue = option?.optionValues?.find(
        (val) => val.name === value,
      );

      if (!optionValue) return;

      onVariantSelect({
        optionName,
        valueName: value,
        fallbackVariant: optionValue.firstSelectableVariant,
        isSelected: isOptionSelected(optionName, value),
        isAvailable: optionValue.available,
      });
    },
    [productOptions, onVariantSelect, isOptionSelected],
  );

  const getSelectedValue = useCallback(
    (optionName: string): string | undefined => {
      return currentSelectedVariant?.selectedOptions?.find(
        (opt) => opt.name === optionName,
      )?.value;
    },
    [currentSelectedVariant],
  );

  return (
    <ProductOptionSelector
      productOptions={productOptions}
      getSelectedValue={getSelectedValue}
      onValueChange={handleValueChange}
      toggleVariant="quickAdd"
      toggleSize="lg"
    />
  );
}
