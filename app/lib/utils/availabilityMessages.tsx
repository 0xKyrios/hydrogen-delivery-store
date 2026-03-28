import type {ProductAvailability} from '~/lib/types/order';
import type {SeasonalEvent} from '~/lib/types/seasonal';
import type {ReactNode} from 'react';

import {SHOP_INFO} from '~/lib/constants/shop';
import {
  formatDisplayDateWithWeekday,
  parseDateOnlyUtc,
} from '~/lib/utils/dateFormatting';

export function getAvailabilityMessage(
  availability?: ProductAvailability,
  seasonalEvent?: SeasonalEvent | null,
): string | null {
  if (!availability || availability.available) {
    return null;
  }

  const formattedDate = availability.selectedDate
    ? formatDisplayDateWithWeekday(parseDateOnlyUtc(availability.selectedDate))
    : null;

  switch (availability.reason) {
    case 'blackout':
      return formattedDate
        ? `Unavailable on ${formattedDate}`
        : 'Unavailable for selected date';
    case 'cutoff_passed':
      return formattedDate
        ? `Pre-orders have closed for ${formattedDate}`
        : 'Pre-orders have closed for this date';
    case 'weekday':
      return 'Fresh items are only available on weekends and selected days';
    case 'out_of_stock':
      return 'Currently out of stock';
    case 'invalid_date':
      return 'Invalid date selected';
    case 'system_error':
      return 'Unable to check availability. Please try again.';
    case 'seasonal_only':
      return seasonalEvent
        ? `Only seasonal products are available during ${seasonalEvent.name} dates`
        : 'Only seasonal products are available on special seasonal dates';
    case 'not_seasonal_date':
      return seasonalEvent
        ? `Seasonal products are only available during ${seasonalEvent.name} dates`
        : 'Seasonal products are only available on special seasonal days';
    default:
      return null;
  }
}

export function getAvailabilityContext(
  availability?: ProductAvailability,
  _seasonalEvent?: SeasonalEvent | null,
): ReactNode | null {
  if (!availability || availability.available) {
    return null;
  }

  switch (availability.reason) {
    case 'cutoff_passed':
      return (
        <p className="text-xs text-red-700/70">
          It&apos;s a bit late, but we sometimes roast extras!{' '}
          <a
            href={SHOP_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-700 underline hover:text-red-800 transition-colors"
          >
            WhatsApp
          </a>{' '}
          us to check real-time availability.
        </p>
      );
    default:
      return null;
  }
}
