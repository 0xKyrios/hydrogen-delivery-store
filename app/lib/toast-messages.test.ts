import {describe, it, expect, beforeEach, vi} from 'vitest';

const toastSpies = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  warning: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: toastSpies,
}));

import {
  TOAST_MESSAGES,
  TOAST_DURATIONS,
  toastCart,
  toastOrder,
  toastSystem,
} from './toast-messages';

describe('toast messages', () => {
  beforeEach(() => {
    toastSpies.success.mockReset();
    toastSpies.error.mockReset();
    toastSpies.info.mockReset();
    toastSpies.warning.mockReset();
  });

  it('formats quantity-specific cart success messages', () => {
    const data = TOAST_MESSAGES.CART.ADD_SUCCESS(3);
    expect(data.description).toBe('3 items');

    toastCart.addSuccess(3);
    expect(toastSpies.success).toHaveBeenCalledWith('Added to order', {
      description: '3 items',
      duration: TOAST_DURATIONS.success,
    });
  });

  it('uses error duration for cart failures', () => {
    toastCart.addError();
    expect(toastSpies.error).toHaveBeenCalledWith(
      'Failed to add to order. Please try again.',
      {description: undefined, duration: TOAST_DURATIONS.error},
    );
  });

  it('shows quantity adjustments with warning details', () => {
    toastCart.quantityAdjusted('Only 3 left. Added 3.');
    expect(toastSpies.warning).toHaveBeenCalledWith('Only 3 left. Added 3.', {
      description: undefined,
      duration: TOAST_DURATIONS.warning,
    });
  });

  it('routes order warnings through toastOrder', () => {
    toastOrder.incompleteSelection();
    expect(toastSpies.warning).toHaveBeenCalledWith(
      'Choose delivery method, date, and time',
      {
        description: undefined,
        duration: TOAST_DURATIONS.warning,
      },
    );
  });

  it('notifies when a saved delivery date expires', () => {
    toastOrder.selectionExpired();
    expect(toastSpies.warning).toHaveBeenCalledWith(
      'Delivery date is no longer available',
      {
        description: 'Please choose another date.',
        duration: TOAST_DURATIONS.warning,
      },
    );
  });

  it('maps system network errors to toast.error', () => {
    toastSystem.networkError();
    expect(toastSpies.error).toHaveBeenCalledWith(
      'Connection error. Please check your connection.',
      {
        description: undefined,
        duration: TOAST_DURATIONS.error,
      },
    );
  });

  it('provides reusable informational copy', () => {
    toastCart.removeSuccess();
    toastCart.removeError();
    toastOrder.validationError();

    expect(toastSpies.success).toHaveBeenCalledWith('Removed from order.', {
      description: undefined,
      duration: TOAST_DURATIONS.success,
    });
    expect(toastSpies.error).toHaveBeenCalledWith(
      'Unable to remove item. Refresh and try again.',
      {
        description: undefined,
        duration: TOAST_DURATIONS.error,
      },
    );
    expect(toastSpies.warning).toHaveBeenCalledWith(
      'Review your delivery details',
      {
        description: 'Update the highlighted fields before continuing.',
        duration: TOAST_DURATIONS.warning,
      },
    );
  });
});
