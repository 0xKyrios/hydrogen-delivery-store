import {fireEvent, render, screen} from '@testing-library/react';
import {act, type ReactNode} from 'react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {AddToCartButton} from './AddToCartButton';

const mocks = vi.hoisted(() => ({
  trackAddToCart: vi.fn(),
  revalidate: vi.fn(),
  toastCart: {
    addError: vi.fn(),
    addSuccess: vi.fn(),
    outOfStock: vi.fn(),
    quantityAdjusted: vi.fn(),
  },
  analyticsCart: null as any,
  rootData: {hasInitialCartId: true} as {hasInitialCartId: boolean},
  fetcher: null as any,
  trackingHandlers: null as {onSuccess: () => void; onError: () => void} | null,
}));

vi.mock('@shopify/hydrogen', () => {
  const CartForm = ({children}: {children: (fetcher: unknown) => ReactNode}) =>
    children(mocks.fetcher);

  return {
    CartForm: Object.assign(CartForm, {
      ACTIONS: {LinesAdd: 'LinesAdd'},
      INPUT_NAME: 'cart-form-input',
    }),
    useAnalytics: () => ({cart: mocks.analyticsCart}),
  };
});

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useRevalidator: () => ({revalidate: mocks.revalidate, state: 'idle'}),
    useRouteLoaderData: () => mocks.rootData,
  };
});

vi.mock('~/components/icons/lucide', () => ({
  Loader2: () => null,
}));

vi.mock('~/hooks/useAnalytics', () => ({
  useAnalytics: () => ({trackAddToCart: mocks.trackAddToCart}),
}));

vi.mock('~/hooks/useEnsureOrderSelection', () => ({
  useEnsureOrderSelection: () => (callback: (() => void) | undefined) => {
    callback?.();
    return true;
  },
}));

vi.mock('~/hooks/useFetcherTracking', () => ({
  useFetcherTrackingWithErrors: (
    _fetcher: unknown,
    handlers: {onSuccess: () => void; onError: () => void},
  ) => {
    mocks.trackingHandlers = handlers;
  },
}));

vi.mock('~/lib/toast-messages', () => ({toastCart: mocks.toastCart}));

vi.mock('~/lib/utils/logger.client', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

function createCart(quantities: Record<string, number>) {
  return {
    lines: {
      nodes: Object.entries(quantities).map(([merchandiseId, quantity]) => ({
        id: `line-${merchandiseId}`,
        quantity,
        merchandise: {id: merchandiseId},
      })),
    },
  };
}

function createLine(quantity: number) {
  return {
    merchandiseId: 'gid://shopify/ProductVariant/1',
    quantity,
    selectedVariant: {
      id: 'gid://shopify/ProductVariant/1',
      title: 'Default Title',
      sku: 'SKU-1',
      price: {amount: '10.00', currencyCode: 'SGD'},
      product: {
        id: 'gid://shopify/Product/1',
        title: 'Product 1',
        vendor: 'TestVendor',
      },
    },
  };
}

describe('AddToCartButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.trackingHandlers = null;
    mocks.analyticsCart = null;
    mocks.rootData = {hasInitialCartId: true};
    mocks.fetcher = {
      state: 'idle',
      data: {cart: createCart({}), warnings: []},
      submit: vi.fn(),
    };
  });

  it('tracks a clean add and shows the success toast', async () => {
    mocks.analyticsCart = createCart({});
    mocks.fetcher.data = {
      cart: createCart({'gid://shopify/ProductVariant/1': 1}),
      warnings: [],
    };

    render(<AddToCartButton lines={[createLine(1)]}>Add</AddToCartButton>);

    fireEvent.click(screen.getByRole('button', {name: 'Add'}));
    await act(async () => mocks.trackingHandlers?.onSuccess());

    expect(mocks.trackAddToCart).toHaveBeenCalledTimes(1);
    expect(mocks.trackAddToCart).toHaveBeenCalledWith(
      [expect.objectContaining({quantity: 1})],
      10,
      'SGD',
    );
    expect(mocks.toastCart.addSuccess).toHaveBeenCalledWith(1);
  });

  it('tracks accepted quantity even when a quantity-adjusted toast suppresses success UI', async () => {
    mocks.analyticsCart = createCart({'gid://shopify/ProductVariant/1': 1});
    mocks.fetcher.data = {
      cart: createCart({'gid://shopify/ProductVariant/1': 3}),
      warnings: [
        {
          code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
          message: 'Only 2 left. Added 2.',
        },
      ],
    };

    render(<AddToCartButton lines={[createLine(5)]}>Add</AddToCartButton>);

    fireEvent.click(screen.getByRole('button', {name: 'Add'}));
    await act(async () => mocks.trackingHandlers?.onSuccess());

    expect(mocks.trackAddToCart).toHaveBeenCalledTimes(1);
    expect(mocks.trackAddToCart).toHaveBeenCalledWith(
      [expect.objectContaining({quantity: 2})],
      20,
      'SGD',
    );
    expect(mocks.toastCart.quantityAdjusted).toHaveBeenCalledWith(
      'Only 2 left. Added 2.',
    );
    expect(mocks.toastCart.addSuccess).not.toHaveBeenCalled();
  });

  it('tracks first-cart partial adds with stock warnings when the root loader confirms no cart existed', async () => {
    mocks.analyticsCart = null;
    mocks.rootData = {hasInitialCartId: false};
    mocks.fetcher.data = {
      cart: createCart({'gid://shopify/ProductVariant/1': 3}),
      warnings: [
        {
          code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
          message: 'Only 3 left. Added 3.',
          target: 'gid://shopify/ProductVariant/1',
        },
      ],
    };

    render(<AddToCartButton lines={[createLine(5)]}>Add</AddToCartButton>);

    fireEvent.click(screen.getByRole('button', {name: 'Add'}));
    await act(async () => mocks.trackingHandlers?.onSuccess());

    expect(mocks.trackAddToCart).toHaveBeenCalledTimes(1);
    expect(mocks.trackAddToCart).toHaveBeenCalledWith(
      [expect.objectContaining({quantity: 3})],
      30,
      'SGD',
    );
    expect(mocks.toastCart.quantityAdjusted).toHaveBeenCalledWith(
      'Only 3 left. Added 3.',
    );
  });

  it('skips warned tracking when the cart state is still pending but a cart id already existed', async () => {
    mocks.analyticsCart = null;
    mocks.rootData = {hasInitialCartId: true};
    mocks.fetcher.data = {
      cart: createCart({'gid://shopify/ProductVariant/1': 3}),
      warnings: [
        {
          code: 'MERCHANDISE_NOT_ENOUGH_STOCK',
          message: 'Only 3 left. Added 3.',
          target: 'gid://shopify/ProductVariant/1',
        },
      ],
    };

    render(<AddToCartButton lines={[createLine(5)]}>Add</AddToCartButton>);

    fireEvent.click(screen.getByRole('button', {name: 'Add'}));
    await act(async () => mocks.trackingHandlers?.onSuccess());

    expect(mocks.trackAddToCart).not.toHaveBeenCalled();
    expect(mocks.toastCart.quantityAdjusted).toHaveBeenCalledWith(
      'Only 3 left. Added 3.',
    );
  });

  it('does not track when an out-of-stock warning results in zero accepted quantity', async () => {
    mocks.analyticsCart = createCart({'gid://shopify/ProductVariant/1': 1});
    mocks.fetcher.data = {
      cart: createCart({'gid://shopify/ProductVariant/1': 1}),
      warnings: [
        {
          code: 'MERCHANDISE_OUT_OF_STOCK',
          message: 'Sorry, this item is sold out.',
        },
      ],
    };

    render(<AddToCartButton lines={[createLine(2)]}>Add</AddToCartButton>);

    fireEvent.click(screen.getByRole('button', {name: 'Add'}));
    await act(async () => mocks.trackingHandlers?.onSuccess());

    expect(mocks.trackAddToCart).not.toHaveBeenCalled();
    expect(mocks.toastCart.outOfStock).toHaveBeenCalledTimes(1);
  });
});
