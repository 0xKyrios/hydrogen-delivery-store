import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ProductCardActions} from './ProductCardActions';

const mockEnsureSelection = vi.fn((action) => action());
const mockOpenDetailsModal = vi.fn();

// Mock dependencies
vi.mock('~/hooks/useEnsureOrderSelection', () => ({
  useEnsureOrderSelection: () => mockEnsureSelection,
}));

vi.mock('~/components/AddToCartButton', () => ({
  AddToCartButton: ({children}: {children: React.ReactNode}) => (
    <button data-testid="add-to-cart-button">{children}</button>
  ),
}));

vi.mock('~/components/quick-add-modal', () => ({
  QuickAddModal: ({isOpen}: {isOpen: boolean}) =>
    isOpen ? <div data-testid="quick-add-modal">Modal Open</div> : null,
}));

vi.mock('~/lib/contexts/OrderSelectionUIContext', () => ({
  useOrderSelectionUI: () => ({
    openDetailsModal: mockOpenDetailsModal,
  }),
}));

describe('ProductCardActions', () => {
  const mockVariant = {
    id: 'variant-1',
    title: 'Default',
    availableForSale: true,
    price: {amount: '45.00', currencyCode: 'SGD' as const},
    product: {
      id: 'gid://shopify/Product/1',
      title: 'Test Product',
      handle: 'test-product',
      vendor: 'TestVendor',
    },
    selectedOptions: [{name: 'Size', value: 'Default'}],
    requiresComponents: false,
    components: {nodes: []},
  };

  const mockProduct = {
    id: 'test-product',
    handle: 'test-product',
    title: 'Test Product',
    description: 'Test description',
    productType: 'Roast',
    tags: [] as string[],
    vendor: 'TestVendor',
    encodedVariantExistence: '',
    encodedVariantAvailability: '',
    featuredImage: null,
    images: {nodes: []},
    priceRange: {
      minVariantPrice: {amount: '45.00', currencyCode: 'SGD' as const},
      maxVariantPrice: {amount: '45.00', currencyCode: 'SGD' as const},
    },
    options: [],
    selectedOrFirstAvailableVariant: mockVariant,
    adjacentVariants: [mockVariant],
    preset: {
      label: 'Default',
      highlightSet: 'default' as const,
      badgeLabel: undefined,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders sold out state when no variant', () => {
    render(
      <ProductCardActions
        variant={null}
        isSelectionCompatible={true}
        requiresQuickAdd={false}
        product={mockProduct}
        productOptions={[]}
      />,
    );

    const button = screen.getByRole('button');
    expect(button).toHaveTextContent('Sold out');
    expect(button).toBeDisabled();
  });

  it('renders view available dates state for incompatible selection', async () => {
    const user = userEvent.setup();

    render(
      <ProductCardActions
        variant={mockVariant}
        isSelectionCompatible={false}
        requiresQuickAdd={false}
        product={mockProduct}
        productOptions={[]}
        nextAvailableDate="2025-01-09"
      />,
    );

    expect(screen.getByText(/Change Dates/i)).toBeInTheDocument();
    expect(screen.getByText('Next available: Thu, 9 Jan')).toBeInTheDocument();

    // Button has aria-label for accessibility
    await user.click(
      screen.getByRole('button', {name: /change delivery date/i}),
    );
    expect(mockOpenDetailsModal).toHaveBeenCalled();
  });

  it('renders unavailable on selected date state for incompatible selection with selectedDate', () => {
    render(
      <ProductCardActions
        variant={mockVariant}
        isSelectionCompatible={false}
        requiresQuickAdd={false}
        product={mockProduct}
        productOptions={[]}
        nextAvailableDate="2025-01-09"
        selectedDate="2025-01-08"
      />,
    );

    expect(screen.getByText('Unavailable on Wed, 8 Jan')).toBeInTheDocument();
    expect(screen.getByText(/Change Dates/i)).toBeInTheDocument();
  });

  it('renders select options button for products requiring quick add', async () => {
    const user = userEvent.setup();

    render(
      <ProductCardActions
        variant={mockVariant}
        isSelectionCompatible={true}
        requiresQuickAdd={true}
        product={mockProduct}
        productOptions={[]}
      />,
    );

    const selectButton = screen.getByRole('button', {name: /customize/i});
    expect(selectButton).toBeInTheDocument();

    // Modal should not be visible initially
    expect(screen.queryByTestId('quick-add-modal')).not.toBeInTheDocument();

    // Click button to open modal
    await user.click(selectButton);

    // Ensure order selection check was called
    expect(mockEnsureSelection).toHaveBeenCalled();

    // Modal should now be visible
    expect(screen.getByTestId('quick-add-modal')).toBeInTheDocument();
  });

  it('renders add to cart button for products not requiring quick add', () => {
    render(
      <ProductCardActions
        variant={mockVariant}
        isSelectionCompatible={true}
        requiresQuickAdd={false}
        product={mockProduct}
        productOptions={[]}
      />,
    );

    const addButton = screen.getByTestId('add-to-cart-button');
    expect(addButton).toHaveTextContent('Add to order');
  });
});
