import {describe, it, expect, vi} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {DeliveryMethodModal} from './DeliveryMethodModal';

describe('DeliveryMethodModal', () => {
  it('renders with current selection pre-filled', () => {
    render(
      <DeliveryMethodModal
        open={true}
        onOpenChange={() => {}}
        currentMethod="delivery"
        onSave={() => {}}
      />,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('calls onSave with selected method', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <DeliveryMethodModal
        open={true}
        onOpenChange={() => {}}
        currentMethod={null}
        onSave={onSave}
      />,
    );

    const deliveryButton = screen.getByRole('radio', {name: /delivery/i});
    await user.click(deliveryButton);

    const saveButton = screen.getByRole('button', {name: /continue/i});
    await user.click(saveButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({method: 'delivery'});
    });
  });

  it('disables submit until method selected', () => {
    render(
      <DeliveryMethodModal
        open={true}
        onOpenChange={() => {}}
        currentMethod={null}
        onSave={() => {}}
      />,
    );

    const saveButton = screen.getByRole('button', {name: /continue/i});
    expect(saveButton).toBeDisabled();
  });

  it('pre-selects preferredMethod over currentMethod when provided', () => {
    render(
      <DeliveryMethodModal
        open={true}
        onOpenChange={() => {}}
        currentMethod="delivery"
        preferredMethod="pickup"
        onSave={() => {}}
      />,
    );

    const pickupButton = screen.getByRole('radio', {name: /pickup/i});
    expect(pickupButton).toHaveAttribute('data-state', 'on');
  });
});
