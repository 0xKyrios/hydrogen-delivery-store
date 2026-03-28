import {describe, it, expect, vi} from 'vitest';
import {render, screen} from '@testing-library/react';
import {DeliveryProgressBar} from './DeliveryProgressBar';
import {DEFAULT_DELIVERY_TIERS} from '~/lib/types/delivery';

// Mock MoneyDisplay as it might depend on context/translations
vi.mock('~/components/MoneyDisplay', () => ({
  MoneyDisplay: ({data, prefix = ''}: {data: any; prefix?: string}) => (
    <span>
      {prefix}
      {data.amount}
    </span>
  ),
}));

describe('DeliveryProgressBar', () => {
  const config = DEFAULT_DELIVERY_TIERS;

  it('shows progress message when below threshold', () => {
    render(
      <DeliveryProgressBar subtotal={40} config={config} currencyCode="SGD" />,
    );

    // At $40, we're in 'Standard delivery' tier (min: 38)
    // amountToFreeDelivery = 90 - 40 = 50
    expect(screen.getByText('50')).toBeInTheDocument();
    expect(screen.getByText(/more to get free delivery/i)).toBeInTheDocument();
  });

  it('shows success state when free delivery unlocked', () => {
    render(
      <DeliveryProgressBar subtotal={100} config={config} currencyCode="SGD" />,
    );

    expect(
      screen.getByText("You've unlocked free delivery."),
    ).toBeInTheDocument();
  });
});
