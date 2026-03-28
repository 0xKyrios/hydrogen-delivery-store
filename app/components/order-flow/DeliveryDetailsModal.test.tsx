import {describe, it, expect, vi} from 'vitest';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router';
import {DeliveryDetailsModal} from './DeliveryDetailsModal';
import {OrderSelectionConflictError} from '~/lib/errors/OrderSelectionConflictError';
import {formatInTimeZone} from 'date-fns-tz';
import {getTimeSlotsForMethod} from '~/lib/constants/order';

// Mock useRouteLoaderData since the component now uses it for seasonal event
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useRouteLoaderData: () => ({
      seasonalEvent: null,
      availabilityOverrides: [],
      deliveryVariantMap: {},
    }),
  };
});

vi.mock('~/lib/contexts/OrderSelectionUIContext', () => ({
  useOrderSelectionUI: () => ({
    openMethodModal: vi.fn(),
    openDetailsModal: vi.fn(),
    closeModals: vi.fn(),
    startCascade: vi.fn(),
  }),
}));

describe('DeliveryDetailsModal', () => {
  function getNextDefaultDeliveryDate(): string {
    const today = new Date();

    for (let offset = 2; offset <= 60; offset++) {
      const candidate = new Date(today);
      candidate.setDate(today.getDate() + offset);
      const dateStr = candidate.toISOString().split('T')[0];
      const slots = getTimeSlotsForMethod('delivery', dateStr);

      if (slots.some((slot) => slot.id === '10_15')) {
        return dateStr;
      }
    }

    throw new Error('Could not find a default delivery date within 60 days');
  }

  it('renders with current selection pre-filled', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);

    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="delivery"
          currentDate={futureDate.toISOString().split('T')[0]}
          currentSlot="10_15"
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('disables submit until date and slot selected', () => {
    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="delivery"
          currentDate={null}
          currentSlot={null}
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    const saveButton = screen.getByRole('button', {name: /save/i});
    expect(saveButton).toBeDisabled();
  });

  it('calls onSave with selected date and slot', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    const dateStr = getNextDefaultDeliveryDate();

    render(
      <DeliveryDetailsModal
        open={true}
        onOpenChange={() => {}}
        method="delivery"
        currentDate={dateStr}
        currentSlot="10_15"
        onSave={onSave}
      />,
    );

    const saveButton = screen.getByRole('button', {name: /save/i});
    await user.click(saveButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        date: dateStr,
        slot: '10_15',
      });
    });
  });

  it('prompts confirmation when conflicts detected', async () => {
    const user = userEvent.setup();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 2);
    const dateStr = futureDate.toISOString().split('T')[0];

    const conflictError = new OrderSelectionConflictError(
      [
        {
          lineId: 'line-1',
          title: 'Fresh Roast',
          quantity: 2,
          reason: 'weekday',
          variantTitle: '12oz Medium Roast',
          selectedOptions: [
            {name: 'Size', value: '12oz'},
            {name: 'Roast', value: 'Medium'},
          ],
          productTitle: 'Fresh Roast',
        },
        {
          lineId: 'line-2',
          title: 'Fresh Roast',
          quantity: 1,
          reason: 'weekday',
          variantTitle: '12oz Medium Roast',
          selectedOptions: [{name: 'Addon', value: 'Extra Sauce'}],
          productTitle: 'Fresh Roast',
        },
      ],
      {method: 'delivery', date: dateStr, slot: '14_15'},
    );

    const onSave = vi
      .fn()
      .mockRejectedValueOnce(conflictError)
      .mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="pickup"
          currentDate={dateStr}
          currentSlot="14_15"
          onSave={onSave}
        />
      </MemoryRouter>,
    );

    const saveButton = screen.getByRole('button', {name: /save/i});
    await user.click(saveButton);

    await screen.findByText(/remove unavailable items/i);
    const conflictDialog = await screen.findByRole('alertdialog');
    const dialogQueries = within(conflictDialog);
    expect(dialogQueries.getByText('x3')).toBeInTheDocument();
    expect(dialogQueries.getAllByText(/fresh roast/i)).toHaveLength(1);

    const confirmButton = screen.getByRole('button', {
      name: /update & remove items/i,
    });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(2);
      expect(onSave).toHaveBeenLastCalledWith(
        {date: dateStr, slot: '14_15'},
        {force: true},
      );
    });
  });

  // Helper function to get a future date by day of week
  function getNextDayOfWeek(dayOfWeek: number): Date {
    const date = new Date();
    date.setDate(
      date.getDate() + ((dayOfWeek + 7 - date.getDay()) % 7 || 7) + 7,
    );
    return date;
  }

  it('shows "Both fresh & frozen available" message for weekend dates', () => {
    vi.useFakeTimers();
    // Set to a date well before the target Saturday to ensure cutoff hasn't passed
    vi.setSystemTime(new Date('2026-02-05T12:00:00+08:00')); // Thursday, Feb 5
    const saturdayDateStr = '2026-02-07'; // Saturday, Feb 7

    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="pickup"
          currentDate={saturdayDateStr}
          currentSlot={null}
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText('7 Feb: Both fresh & frozen available'),
    ).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('shows "Only frozen available" message for weekday dates', () => {
    const futureTuesday = getNextDayOfWeek(2); // Tuesday
    const tuesdayDateStr = futureTuesday.toISOString().split('T')[0];

    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="pickup"
          currentDate={tuesdayDateStr}
          currentSlot={null}
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    const dateStr = formatInTimeZone(
      new Date(tuesdayDateStr + 'T00:00:00'),
      'Asia/Singapore',
      'd MMM',
    );
    expect(
      screen.getByText(`${dateStr}: Only frozen available`),
    ).toBeInTheDocument();
  });

  it('shows placeholder message when no date selected', () => {
    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="delivery"
          currentDate={null}
          currentSlot={null}
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText('Select date to see fresh roast availability'),
    ).toBeInTheDocument();
  });

  it('shows "Only frozen available" for fresh day when fresh cutoff has passed', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-12-26T21:00:00+08:00')); // Dec 26, 9 PM SGT

    render(
      <MemoryRouter>
        <DeliveryDetailsModal
          open={true}
          onOpenChange={() => {}}
          method="pickup"
          currentDate="2025-12-27" // Saturday - a fresh day
          currentSlot={null}
          onSave={() => {}}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByText('27 Dec: Only frozen available'),
    ).toBeInTheDocument();

    vi.useRealTimers();
  });
});
