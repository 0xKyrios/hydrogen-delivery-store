import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {OrderSelectionCells} from './OrderSelectionCells';
import {OrderProvider} from '~/lib/contexts/OrderContext';
import {OrderSelectionUIProvider} from '~/components/order-flow/OrderSelectionProvider';
import {OrderAttentionProvider} from '~/components/OrderAttentionProvider';

// Mock react-router hooks
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useRevalidator: () => ({
      revalidate: vi.fn(),
      state: 'idle',
    }),
    useRouteLoaderData: () => ({
      availabilityOverrides: [],
    }),
  };
});

describe('OrderSelectionCells', () => {
  function renderWithProviders() {
    return render(
      <OrderProvider>
        <OrderSelectionUIProvider>
          <OrderAttentionProvider>
            <OrderSelectionCells />
          </OrderAttentionProvider>
        </OrderSelectionUIProvider>
      </OrderProvider>,
    );
  }

  it('shows "Select ›" when no selection', () => {
    renderWithProviders();

    const cells = screen.getAllByText('Select ›');
    expect(cells.length).toBeGreaterThan(0);
  });

  it('displays formatted selection', () => {
    renderWithProviders();

    // Check for both cells by data attributes
    expect(screen.getByText('Delivery')).toBeInTheDocument();
    expect(screen.getByText('Method')).toBeInTheDocument();
    expect(screen.getByText('Date &')).toBeInTheDocument();
    expect(screen.getByText('Time')).toBeInTheDocument();
  });

  it('opens DeliveryMethodModal when method cell clicked', async () => {
    const user = userEvent.setup();

    renderWithProviders();

    const cells = screen.getAllByText('Select ›');
    await user.click(cells[0]); // Click first cell (delivery method)

    // Dialog should appear
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('opens method modal first when date cell clicked without method', async () => {
    const user = userEvent.setup();

    renderWithProviders();

    const cells = screen.getAllByText('Select ›');
    await user.click(cells[1]);

    expect(
      screen.getByText('How would you like to receive your order?'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Select Date & Time')).not.toBeInTheDocument();
  });
});
