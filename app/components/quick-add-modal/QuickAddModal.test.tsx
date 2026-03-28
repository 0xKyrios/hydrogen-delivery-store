import React, {type ReactNode, Children, cloneElement} from 'react';
import {describe, it, expect, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import {QuickAddModal} from './index';
import type {MenuProductFragment} from 'storefrontapi.generated';
import type {MappedProductOptions} from '@shopify/hydrogen';

// Mock dependencies
vi.mock('~/components/OrderAttentionProvider', () => ({
  useOrderAttention: () => ({clearAttention: vi.fn()}),
}));

vi.mock('@shopify/hydrogen', () => ({
  Image: ({data, alt, ...props}: {data?: {url?: string}; alt?: string}) => (
    <img src={data?.url ?? ''} alt={alt ?? ''} {...props} />
  ),
  Money: ({data}: {data: {amount: string; currencyCode: string}}) => (
    <span>
      {data.amount} {data.currencyCode}
    </span>
  ),
}));

vi.mock('~/components/ui/dialog', () => ({
  Dialog: ({
    open,
    children,
    onOpenChange,
  }: {
    open: boolean;
    children: ReactNode;
    onOpenChange?: (open: boolean) => void;
  }) => {
    if (open && onOpenChange) {
      (globalThis as any).__testDialogOnOpenChange = onOpenChange;
    }
    return open ? <div data-testid="dialog-wrapper">{children}</div> : null;
  },
  DialogContent: ({children, ...props}: {children: ReactNode}) => (
    <div role="dialog" {...props}>
      {children}
    </div>
  ),
  DialogHeader: ({children}: {children: ReactNode}) => <div>{children}</div>,
  DialogTitle: ({children}: {children: ReactNode}) => <h2>{children}</h2>,
  DialogDescription: ({children}: {children: ReactNode}) => <p>{children}</p>,
  DialogClose: ({
    children,
    asChild,
  }: {
    children: ReactNode;
    asChild?: boolean;
  }) => {
    if (asChild) {
      const child = Children.only(children) as React.ReactElement<any>;
      return cloneElement(child, {
        onClick: (e: React.MouseEvent) => {
          const existingOnClick = child.props.onClick;
          existingOnClick?.(e);
          // Call Dialog's onOpenChange to close
          const onOpenChange = (globalThis as any).__testDialogOnOpenChange;
          onOpenChange?.(false);
        },
      });
    }
    return <button aria-label="Close modal">{children}</button>;
  },
}));

vi.mock('~/lib/toast-messages', () => ({
  toastCart: {
    addSuccessWithName: vi.fn(),
  },
}));

vi.mock('~/components/AddToCartButton', () => ({
  AddToCartButton: ({
    children,
    disabled,
    onSuccess,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onSuccess?: () => void;
  }) => (
    <button data-testid="add-to-cart" disabled={disabled} onClick={onSuccess}>
      {children}
    </button>
  ),
}));

vi.mock('~/components/ProductPrice', () => ({
  ProductPrice: ({price}: {price?: {amount: string; currencyCode: string}}) => (
    <div data-testid="price">{price?.amount}</div>
  ),
}));

vi.mock('./VariantSelector', () => ({
  VariantSelector: ({
    productOptions,
    onVariantSelect,
  }: {
    productOptions: Array<{
      name: string;
      optionValues: Array<{
        name: string;
        available?: boolean;
        firstSelectableVariant: unknown;
      }>;
    }>;
    onVariantSelect: (params: {
      optionName: string;
      valueName: string;
      fallbackVariant: unknown;
      isSelected: boolean;
      isAvailable: boolean;
    }) => void;
  }) => (
    <div data-testid="variant-selector">
      {productOptions.map((option) => (
        <div key={option.name} data-testid={`option-${option.name}`}>
          {option.optionValues.map((value) => (
            <button
              key={value.name}
              data-testid={`option-${option.name}-${value.name}`}
              role="radio"
              aria-label={value.name}
              aria-checked="false"
              onClick={() =>
                onVariantSelect({
                  optionName: option.name,
                  valueName: value.name,
                  fallbackVariant: value.firstSelectableVariant,
                  isSelected: false,
                  isAvailable: value.available ?? true,
                })
              }
            >
              {value.name}
            </button>
          ))}
        </div>
      ))}
    </div>
  ),
}));

const defaultVariantProduct = {
  id: 'gid://shopify/Product/1',
  title: 'Test Product',
  handle: 'test-product',
  vendor: 'TestVendor',
  productType: 'Test',
  tags: [],
} as const;

const withVariantProduct = <T extends object>(
  variant: T,
): T & {product: typeof defaultVariantProduct; components: {nodes: []}} => ({
  ...variant,
  product: defaultVariantProduct,
  components: {nodes: []},
});

const createMockProduct = (
  overrides?: Partial<MenuProductFragment>,
): MenuProductFragment =>
  ({
    id: 'product-1',
    handle: 'test-product',
    title: 'Test Product',
    vendor: 'TestVendor',
    productType: 'Test',
    tags: [],
    description: 'Test description',
    shortDescription: {value: 'Test short description'},
    featuredImage: {
      id: 'image-1',
      url: 'https://example.com/image.webp',
      altText: 'Test image',
      width: 800,
      height: 600,
    },
    selectedOrFirstAvailableVariant: withVariantProduct({
      id: 'variant-1',
      title: 'Small / Red',
      availableForSale: true,
      price: {amount: '10.00', currencyCode: 'USD' as const},
      selectedOptions: [
        {name: 'Size', value: 'Small'},
        {name: 'Color', value: 'Red'},
      ],
      requiresComponents: false,
    }),
    options: [
      {
        name: 'Size',
        optionValues: [
          {
            name: 'Small',
            firstSelectableVariant: withVariantProduct({
              id: 'variant-small',
              title: 'Small',
              availableForSale: true,
              price: {amount: '10.00', currencyCode: 'USD' as const},
              selectedOptions: [{name: 'Size', value: 'Small'}],
              requiresComponents: false,
            }),
          },
        ],
      },
    ],
    ...overrides,
  }) as MenuProductFragment;

describe('QuickAddModal', () => {
  it('should not render when closed', () => {
    const product = createMockProduct();
    render(
      <QuickAddModal isOpen={false} onClose={vi.fn()} product={product} />,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should render product information when open', () => {
    const product = createMockProduct();
    render(<QuickAddModal isOpen={true} onClose={vi.fn()} product={product} />);

    expect(screen.getAllByText('Test Product').length).toBeGreaterThan(0);
    expect(screen.getByText('Test short description')).toBeInTheDocument();
    expect(screen.getByTestId('price')).toHaveTextContent('10.00');
  });

  it('should not render short description when metafield missing', () => {
    const product = createMockProduct({shortDescription: null});
    render(<QuickAddModal isOpen={true} onClose={vi.fn()} product={product} />);

    expect(
      screen.queryByText('Test short description'),
    ).not.toBeInTheDocument();
  });

  it('should disable add to cart when variant unavailable', () => {
    const outOfStockVariant = withVariantProduct({
      id: 'variant-1',
      title: 'Small / Red',
      availableForSale: false,
      price: {amount: '10.00', currencyCode: 'USD' as const},
      selectedOptions: [{name: 'Size', value: 'Small'}],
      requiresComponents: false,
    });

    const product = createMockProduct({
      selectedOrFirstAvailableVariant: outOfStockVariant,
      adjacentVariants: [outOfStockVariant],
      options: [
        {
          name: 'Size',
          optionValues: [
            {
              name: 'Small',
              firstSelectableVariant: outOfStockVariant,
            },
          ],
        },
      ],
    });

    render(<QuickAddModal isOpen={true} onClose={vi.fn()} product={product} />);

    expect(screen.getByTestId('add-to-cart')).toBeDisabled();
  });

  it('prefers an available variant when the selected variant is out of stock', () => {
    const outOfStockVariant = withVariantProduct({
      id: 'variant-1',
      title: 'Small / Red',
      availableForSale: false,
      price: {amount: '10.00', currencyCode: 'USD' as const},
      selectedOptions: [{name: 'Size', value: 'Small'}],
      requiresComponents: false,
    });
    const availableVariant = withVariantProduct({
      id: 'variant-2',
      title: 'Large / Red',
      availableForSale: true,
      price: {amount: '12.00', currencyCode: 'USD' as const},
      selectedOptions: [{name: 'Size', value: 'Large'}],
      requiresComponents: false,
    });

    const product = createMockProduct({
      selectedOrFirstAvailableVariant: outOfStockVariant,
      adjacentVariants: [outOfStockVariant, availableVariant],
      options: [
        {
          name: 'Size',
          optionValues: [
            {
              name: 'Small',
              firstSelectableVariant: outOfStockVariant,
            },
            {
              name: 'Large',
              firstSelectableVariant: availableVariant,
            },
          ],
        },
      ],
    });

    render(<QuickAddModal isOpen={true} onClose={vi.fn()} product={product} />);

    expect(screen.getByTestId('price')).toHaveTextContent('12.00');
    expect(screen.getByTestId('add-to-cart')).toBeEnabled();
  });

  it('should call onClose when close button clicked', () => {
    const onClose = vi.fn();
    const product = createMockProduct();

    render(<QuickAddModal isOpen={true} onClose={onClose} product={product} />);

    const closeButton = screen.getByLabelText('Close modal');
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('should handle product with no image', () => {
    const product = createMockProduct({featuredImage: undefined});

    render(<QuickAddModal isOpen={true} onClose={vi.fn()} product={product} />);

    expect(screen.getByText('No image available')).toBeInTheDocument();
  });

  it('should close modal after successful add to cart', () => {
    const onClose = vi.fn();
    const product = createMockProduct();

    render(<QuickAddModal isOpen={true} onClose={onClose} product={product} />);

    fireEvent.click(screen.getByTestId('add-to-cart'));

    expect(onClose).toHaveBeenCalled();
  });

  it('should update selected variant when modal reopens', () => {
    const product = createMockProduct();
    const {rerender} = render(
      <QuickAddModal isOpen={false} onClose={vi.fn()} product={product} />,
    );

    // Reopen with new variant
    rerender(
      <QuickAddModal
        isOpen={true}
        onClose={vi.fn()}
        product={product}
        selectedVariant={withVariantProduct({
          id: 'variant-2',
          title: 'Large / Blue',
          availableForSale: true,
          price: {amount: '20.00', currencyCode: 'USD' as const},
          selectedOptions: [],
          requiresComponents: false,
        })}
      />,
    );

    expect(screen.getByTestId('price')).toHaveTextContent('20.00');
  });

  describe('Multi-option variant selection', () => {
    const createMultiOptionProduct = (): MenuProductFragment =>
      ({
        id: 'product-multi',
        handle: 'multi-product',
        title: 'Multi-Option Product',
        vendor: 'TestVendor',
        productType: 'Test',
        tags: [],
        description: 'Product with size and color',
        featuredImage: {
          id: 'image-1',
          url: 'https://example.com/image.webp',
          altText: 'Test image',
          width: 800,
          height: 600,
        },
        images: {nodes: []},
        priceRange: {
          minVariantPrice: {amount: '10.00', currencyCode: 'USD' as const},
          maxVariantPrice: {amount: '15.00', currencyCode: 'USD' as const},
        },
        selectedOrFirstAvailableVariant: withVariantProduct({
          id: 'variant-small-red',
          title: 'Small / Red',
          availableForSale: true,
          price: {amount: '10.00', currencyCode: 'USD' as const},
          selectedOptions: [
            {name: 'Size', value: 'Small'},
            {name: 'Color', value: 'Red'},
          ],
          requiresComponents: false,
        }),
        adjacentVariants: [
          withVariantProduct({
            id: 'variant-small-red',
            title: 'Small / Red',
            availableForSale: true,
            price: {amount: '10.00', currencyCode: 'USD' as const},
            selectedOptions: [
              {name: 'Size', value: 'Small'},
              {name: 'Color', value: 'Red'},
            ],
            requiresComponents: false,
          }),
          withVariantProduct({
            id: 'variant-small-blue',
            title: 'Small / Blue',
            availableForSale: true,
            price: {amount: '12.00', currencyCode: 'USD' as const},
            selectedOptions: [
              {name: 'Size', value: 'Small'},
              {name: 'Color', value: 'Blue'},
            ],
            requiresComponents: false,
          }),
          withVariantProduct({
            id: 'variant-large-red',
            title: 'Large / Red',
            availableForSale: true,
            price: {amount: '15.00', currencyCode: 'USD' as const},
            selectedOptions: [
              {name: 'Size', value: 'Large'},
              {name: 'Color', value: 'Red'},
            ],
            requiresComponents: false,
          }),
          withVariantProduct({
            id: 'variant-large-blue',
            title: 'Large / Blue',
            availableForSale: true,
            price: {amount: '18.00', currencyCode: 'USD' as const},
            selectedOptions: [
              {name: 'Size', value: 'Large'},
              {name: 'Color', value: 'Blue'},
            ],
            requiresComponents: false,
          }),
        ],
        options: [
          {
            name: 'Size',
            optionValues: [
              {
                name: 'Small',
                firstSelectableVariant: withVariantProduct({
                  id: 'variant-small-red',
                  title: 'Small / Red',
                  availableForSale: true,
                  price: {amount: '10.00', currencyCode: 'USD' as const},
                  selectedOptions: [
                    {name: 'Size', value: 'Small'},
                    {name: 'Color', value: 'Red'},
                  ],
                  requiresComponents: false,
                }),
              },
              {
                name: 'Large',
                firstSelectableVariant: withVariantProduct({
                  id: 'variant-large-blue',
                  title: 'Large / Blue',
                  availableForSale: true,
                  price: {amount: '18.00', currencyCode: 'USD' as const},
                  selectedOptions: [
                    {name: 'Size', value: 'Large'},
                    {name: 'Color', value: 'Blue'},
                  ],
                  requiresComponents: false,
                }),
              },
            ],
          },
          {
            name: 'Color',
            optionValues: [
              {
                name: 'Red',
                firstSelectableVariant: withVariantProduct({
                  id: 'variant-small-red',
                  title: 'Small / Red',
                  availableForSale: true,
                  price: {amount: '10.00', currencyCode: 'USD' as const},
                  selectedOptions: [
                    {name: 'Size', value: 'Small'},
                    {name: 'Color', value: 'Red'},
                  ],
                  requiresComponents: false,
                }),
              },
              {
                name: 'Blue',
                firstSelectableVariant: withVariantProduct({
                  id: 'variant-small-blue',
                  title: 'Small / Blue',
                  availableForSale: true,
                  price: {amount: '12.00', currencyCode: 'USD' as const},
                  selectedOptions: [
                    {name: 'Size', value: 'Small'},
                    {name: 'Color', value: 'Blue'},
                  ],
                  requiresComponents: false,
                }),
              },
            ],
          },
        ],
      }) as MenuProductFragment;

    it('should find correct variant when switching from Small/Red to Large/Red', () => {
      const product = createMultiOptionProduct();
      const productOptions = [
        {
          id: 'option-size',
          name: 'Size',
          values: ['Small', 'Large'],
          optionValues: [
            {
              id: 'val-small',
              name: 'Small',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-large',
              name: 'Large',
              firstSelectableVariant: product.adjacentVariants![3],
              swatch: null,
              to: '',
            },
          ],
        },
        {
          id: 'option-color',
          name: 'Color',
          values: ['Red', 'Blue'],
          optionValues: [
            {
              id: 'val-red',
              name: 'Red',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-blue',
              name: 'Blue',
              firstSelectableVariant: product.adjacentVariants![1],
              swatch: null,
              to: '',
            },
          ],
        },
      ] as unknown as MappedProductOptions[];

      render(
        <QuickAddModal
          isOpen={true}
          onClose={vi.fn()}
          product={product}
          productOptions={productOptions}
          selectedVariant={product.selectedOrFirstAvailableVariant}
        />,
      );

      // Initially Small/Red ($10)
      expect(screen.getByTestId('price')).toHaveTextContent('10.00');

      // Click Large size - should get Large/Red ($15), not Large/Blue ($18)
      const largeButton = screen.getByRole('radio', {name: /large/i});
      fireEvent.click(largeButton);

      // Should switch to Large/Red, maintaining Color selection
      expect(screen.getByTestId('price')).toHaveTextContent('15.00');
    });

    it('should find correct variant when switching from Small/Red to Small/Blue', () => {
      const product = createMultiOptionProduct();
      const productOptions = [
        {
          id: 'option-size',
          name: 'Size',
          values: ['Small', 'Large'],
          optionValues: [
            {
              id: 'val-small',
              name: 'Small',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-large',
              name: 'Large',
              firstSelectableVariant: product.adjacentVariants![3],
              swatch: null,
              to: '',
            },
          ],
        },
        {
          id: 'option-color',
          name: 'Color',
          values: ['Red', 'Blue'],
          optionValues: [
            {
              id: 'val-red',
              name: 'Red',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-blue',
              name: 'Blue',
              firstSelectableVariant: product.adjacentVariants![1],
              swatch: null,
              to: '',
            },
          ],
        },
      ] as unknown as MappedProductOptions[];

      render(
        <QuickAddModal
          isOpen={true}
          onClose={vi.fn()}
          product={product}
          productOptions={productOptions}
          selectedVariant={product.selectedOrFirstAvailableVariant}
        />,
      );

      // Initially Small/Red ($10)
      expect(screen.getByTestId('price')).toHaveTextContent('10.00');

      // Click Blue color - should get Small/Blue ($12), not Large/Blue ($18)
      const blueButton = screen.getByRole('radio', {name: /blue/i});
      fireEvent.click(blueButton);

      // Should switch to Small/Blue, maintaining Size selection
      expect(screen.getByTestId('price')).toHaveTextContent('12.00');
    });

    it('should handle sequential option changes correctly', () => {
      const product = createMultiOptionProduct();
      const productOptions = [
        {
          id: 'option-size',
          name: 'Size',
          values: ['Small', 'Large'],
          optionValues: [
            {
              id: 'val-small',
              name: 'Small',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-large',
              name: 'Large',
              firstSelectableVariant: product.adjacentVariants![3],
              swatch: null,
              to: '',
            },
          ],
        },
        {
          id: 'option-color',
          name: 'Color',
          values: ['Red', 'Blue'],
          optionValues: [
            {
              id: 'val-red',
              name: 'Red',
              firstSelectableVariant: product.adjacentVariants![0],
              swatch: null,
              to: '',
            },
            {
              id: 'val-blue',
              name: 'Blue',
              firstSelectableVariant: product.adjacentVariants![1],
              swatch: null,
              to: '',
            },
          ],
        },
      ] as unknown as MappedProductOptions[];

      render(
        <QuickAddModal
          isOpen={true}
          onClose={vi.fn()}
          product={product}
          productOptions={productOptions}
          selectedVariant={product.selectedOrFirstAvailableVariant}
        />,
      );

      // Start: Small/Red ($10)
      expect(screen.getByTestId('price')).toHaveTextContent('10.00');

      // Click Large → should get Large/Red ($15)
      fireEvent.click(screen.getByRole('radio', {name: /large/i}));
      expect(screen.getByTestId('price')).toHaveTextContent('15.00');

      // Click Blue → should get Large/Blue ($18)
      fireEvent.click(screen.getByRole('radio', {name: /blue/i}));
      expect(screen.getByTestId('price')).toHaveTextContent('18.00');

      // Click Small → should get Small/Blue ($12)
      fireEvent.click(screen.getByRole('radio', {name: /small/i}));
      expect(screen.getByTestId('price')).toHaveTextContent('12.00');

      // Click Red → should get Small/Red ($10)
      fireEvent.click(screen.getByRole('radio', {name: /red/i}));
      expect(screen.getByTestId('price')).toHaveTextContent('10.00');
    });
  });
});
