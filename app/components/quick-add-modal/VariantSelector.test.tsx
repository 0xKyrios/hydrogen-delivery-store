import {describe, it, expect, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {VariantSelector} from './VariantSelector';
import type {MappedProductOptions} from '@shopify/hydrogen';
import type {MenuProductFragment} from 'storefrontapi.generated';

type MockVariant = NonNullable<
  MenuProductFragment['selectedOrFirstAvailableVariant']
>;

const createMockVariant = (
  id: string,
  selectedOptions: Array<{name: string; value: string}> = [],
  availableForSale = true,
): MockVariant =>
  ({
    id,
    title: `Variant ${id}`,
    availableForSale,
    price: {amount: '10.00', currencyCode: 'USD'},
    selectedOptions,
    requiresComponents: false,
    product: {
      id: 'gid://shopify/Product/1',
      title: 'Test Product',
      handle: 'test-product',
      vendor: 'TestVendor',
    },
  }) as MockVariant;

describe('VariantSelector - Edge Cases', () => {
  const mockOnVariantSelect = vi.fn();

  const mockProductOptions = [
    {
      name: 'Size',
      optionValues: [
        {
          id: 'small',
          name: 'Small',
          available: true,
          exists: true,
          firstSelectableVariant: createMockVariant('variant-small', [
            {name: 'Size', value: 'Small'},
          ]),
        } as MappedProductOptions['optionValues'][number],
        {
          id: 'large',
          name: 'Large',
          available: true,
          exists: true,
          firstSelectableVariant: createMockVariant('variant-large', [
            {name: 'Size', value: 'Large'},
          ]),
        } as MappedProductOptions['optionValues'][number],
      ],
    },
    {
      name: 'Color',
      optionValues: [
        {
          id: 'red',
          name: 'Red',
          available: true,
          exists: true,
          firstSelectableVariant: createMockVariant('variant-red', [
            {name: 'Color', value: 'Red'},
          ]),
        } as MappedProductOptions['optionValues'][number],
        {
          id: 'blue',
          name: 'Blue',
          available: false, // Unavailable color
          exists: false,
          firstSelectableVariant: null,
          swatch: null,
        } as MappedProductOptions['optionValues'][number],
      ],
    },
  ] as MappedProductOptions[];

  const mockCurrentVariant: MenuProductFragment['selectedOrFirstAvailableVariant'] =
    createMockVariant('variant-small-red', [
      {name: 'Size', value: 'Small'},
      {name: 'Color', value: 'Red'},
    ]);

  it('should call onVariantSelect with correct fallbackVariant when selecting available option', () => {
    render(
      <VariantSelector
        productOptions={mockProductOptions}
        onVariantSelect={mockOnVariantSelect}
        currentSelectedVariant={mockCurrentVariant}
      />,
    );

    const largeButton = screen.getByRole('radio', {name: /large/i});
    fireEvent.click(largeButton);

    expect(mockOnVariantSelect).toHaveBeenCalledWith({
      optionName: 'Size',
      valueName: 'Large',
      fallbackVariant: expect.objectContaining({id: 'variant-large'}),
      isSelected: false,
      isAvailable: true,
    });
  });

  it('should handle unavailable variants correctly', () => {
    render(
      <VariantSelector
        productOptions={mockProductOptions}
        onVariantSelect={mockOnVariantSelect}
        currentSelectedVariant={mockCurrentVariant}
      />,
    );

    const blueButton = screen.getByRole('radio', {name: /blue/i});
    expect(blueButton).toBeDisabled();
  });

  it('should provide fallbackVariant as null when variant does not exist', () => {
    const optionsWithNullFallback = [
      {
        name: 'Size',
        optionValues: [
          {
            id: 'small',
            name: 'Small',
            available: true,
            exists: true,
            firstSelectableVariant: createMockVariant('variant-small', [
              {name: 'Size', value: 'Small'},
            ]),
          } as MappedProductOptions['optionValues'][number],
          {
            id: 'xl',
            name: 'XL',
            available: false,
            exists: false,
            firstSelectableVariant: null, // No fallback available
            swatch: null,
          } as MappedProductOptions['optionValues'][number],
        ],
      },
    ] as MappedProductOptions[];

    render(
      <VariantSelector
        productOptions={optionsWithNullFallback}
        onVariantSelect={mockOnVariantSelect}
        currentSelectedVariant={null}
      />,
    );

    const xlButton = screen.getByRole('radio', {name: /xl/i});
    expect(xlButton).toBeDisabled();
  });

  it('should handle multi-option selection with partial availability', () => {
    // Scenario: User selects Size:Large first, then Color:Red
    // Testing that fallbackVariant is used correctly for cross-option selections
    const {rerender} = render(
      <VariantSelector
        productOptions={mockProductOptions}
        onVariantSelect={mockOnVariantSelect}
        currentSelectedVariant={mockCurrentVariant}
      />,
    );

    // Select Large size
    const largeButton = screen.getByRole('radio', {name: /large/i});
    fireEvent.click(largeButton);

    // Simulate state update with new selected variant
    const updatedVariant: MenuProductFragment['selectedOrFirstAvailableVariant'] =
      createMockVariant('variant-large', [{name: 'Size', value: 'Large'}]);

    rerender(
      <VariantSelector
        productOptions={mockProductOptions}
        onVariantSelect={mockOnVariantSelect}
        currentSelectedVariant={updatedVariant}
      />,
    );

    // Now select Red color
    const redButton = screen.getByRole('radio', {name: /red/i});
    fireEvent.click(redButton);

    // Should have been called with fallback variant
    expect(mockOnVariantSelect).toHaveBeenLastCalledWith({
      optionName: 'Color',
      valueName: 'Red',
      fallbackVariant: expect.objectContaining({id: 'variant-red'}),
      isSelected: false,
      isAvailable: true,
    });
  });
});
