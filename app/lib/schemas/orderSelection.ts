import {z} from 'zod';
import {addMonths, isAfter} from 'date-fns';
import {isDateAfterCutoff} from '~/lib/utils/dateValidation';
import {getAllTimeSlotIds, ORDER_DEFAULTS} from '~/lib/config/orderDefaults';

export const deliveryMethodSchema = z.object({
  method: z.enum(['delivery', 'pickup']),
});

export const deliveryDetailsSchema = z.object({
  date: z
    .string()
    .min(1, {message: 'Please select a delivery date'})
    .refine((dateStr) => isDateAfterCutoff(dateStr), {
      message: 'Must order by 8 PM the day before',
    })
    .refine(
      (dateStr) => {
        const date = new Date(dateStr + 'T00:00:00');
        const maxDate = addMonths(
          new Date(),
          ORDER_DEFAULTS.maxOrderAheadMonths,
        );
        return !isAfter(date, maxDate);
      },
      {
        message: 'Orders can only be placed up to 3 months in advance',
      },
    ),
  slot: z.enum(getAllTimeSlotIds() as [string, ...string[]]),
});

export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;
export type DeliveryDetails = z.infer<typeof deliveryDetailsSchema>;
