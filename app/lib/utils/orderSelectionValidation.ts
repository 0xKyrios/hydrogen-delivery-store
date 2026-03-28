import type {
  OrderSelection,
  FulfillmentMethod,
  TimeSlot,
  ValidationResult,
  AggregateResult,
} from '~/lib/types/order';
import {
  ORDER_DEFAULTS,
  getAllTimeSlotIds,
  getTimeSlotsForMethod,
} from '~/lib/constants/order';
import {VALIDATION_ERRORS} from '~/lib/constants/errorMessages';
import {parse, isValid, format} from 'date-fns';
import {isDateAfterCutoff} from './dateValidation';

/**
 * VALIDATION MODES
 *
 * 'partial' - Allows incomplete selections during step-by-step order building
 * 'complete' - Requires method + date + slot (used at checkout/add-to-cart)
 *
 * Both modes validate date rules when date is provided.
 */

/**
 * Check if order selection is complete (has all required fields)
 * @param selection - Order selection to check
 * @returns true if selection has method, date, and slot
 */
export function isOrderSelectionComplete(
  selection: OrderSelection | null | undefined,
): boolean {
  if (!selection) return false;
  if (!selection.method) return false;
  if (!selection.date) return false;
  return Boolean(selection.slot);
}

/**
 * Normalizes raw selection input into a valid OrderSelection object
 * @param selection - Raw input data
 * @param previousSelection - Optional previous selection to merge with
 * @returns Normalized OrderSelection
 */
export function normalizeSelectionInput(
  selection: Partial<OrderSelection>,
  previousSelection?: OrderSelection,
): OrderSelection {
  const base = previousSelection || {
    method: null,
    date: null,
    slot: null,
  };

  // Normalize method
  let method: FulfillmentMethod | null = base.method;
  if (selection.method !== undefined) {
    method =
      selection.method === 'pickup' || selection.method === 'delivery'
        ? selection.method
        : null;
  }

  // Normalize date
  let date: string | null = base.date;
  if (selection.date !== undefined) {
    if (!selection.date) {
      date = null;
    } else {
      const parsed = parse(selection.date, 'yyyy-MM-dd', new Date());
      date = isValid(parsed) ? format(parsed, 'yyyy-MM-dd') : null;
    }
  }

  // Normalize slot
  let slot: TimeSlot = base.slot;
  if (selection.slot !== undefined) {
    const allowedSlots = method
      ? getTimeSlotsForMethod(method, date ?? base.date ?? undefined).map(
          (timeSlot) => timeSlot.id,
        )
      : getAllTimeSlotIds();
    slot = allowedSlots.includes(selection.slot as any) ? selection.slot : null;
  }

  return {method, date, slot};
}

/**
 * Validates date selection against cutoff and weekend rules
 * @param selection - Order selection to validate
 * @param now - Current date for validation (defaults to now)
 * @returns ValidationResult
 */
export function validateDate(
  selection: OrderSelection,
  now: Date = new Date(),
): ValidationResult {
  if (!selection.date) {
    return {
      isValid: false,
      error: VALIDATION_ERRORS.DATE_REQUIRED,
      field: 'date',
    };
  }

  const selectedDate = parse(selection.date, 'yyyy-MM-dd', new Date());

  if (!isValid(selectedDate)) {
    return {
      isValid: false,
      error: 'Invalid date format',
      field: 'date',
    };
  }

  // Check if date is in the past
  const today = format(now, 'yyyy-MM-dd');
  if (selection.date < today) {
    return {
      isValid: false,
      error: 'Date cannot be in the past',
      field: 'date',
    };
  }

  // Check if date is past cutoff time
  if (
    !isDateAfterCutoff(
      selection.date,
      now,
      ORDER_DEFAULTS.cutoffs.standard,
      ORDER_DEFAULTS.timeZone,
    )
  ) {
    return {
      isValid: false,
      error: 'Must order by 6 PM the day before',
      field: 'date',
    };
  }

  return {isValid: true};
}

/**
 * Validates time slot selection
 * @param selection - Order selection to validate
 * @param mode - Validation mode: 'partial' allows incomplete selections, 'complete' requires full selection
 * @returns ValidationResult
 */
export function validateSlot(
  selection: OrderSelection,
  mode: 'partial' | 'complete' = 'complete',
): ValidationResult {
  // In partial mode without method, slot is optional
  if (!selection.method) {
    if (selection.slot) {
      const allowedSlots = getAllTimeSlotIds();
      const validSlot = allowedSlots.includes(selection.slot as any);
      if (!validSlot) {
        return {
          isValid: false,
          error: 'Invalid time slot',
          field: 'slot',
        };
      }
    }
    return {isValid: true};
  }

  // In complete mode, slot is required for BOTH pickup and delivery
  if (mode === 'complete' && !selection.slot) {
    return {
      isValid: false,
      error: VALIDATION_ERRORS.SLOT_REQUIRED,
      field: 'slot',
    };
  }

  // If slot provided, validate it exists in config
  if (selection.slot) {
    const allowedSlots = getTimeSlotsForMethod(
      selection.method,
      selection.date ?? undefined,
    ).map((timeSlot) => timeSlot.id);
    const validSlot = allowedSlots.includes(selection.slot as any);
    if (!validSlot) {
      return {
        isValid: false,
        error: 'Invalid time slot',
        field: 'slot',
      };
    }
  }

  return {isValid: true};
}

/**
 * Validates complete order selection
 * @param selection - Order selection to validate
 * @param now - Current date for validation
 * @param options - Validation options (mode defaults to 'complete')
 * @returns AggregateResult with all validation errors
 */
export function validateSelection(
  selection: OrderSelection,
  options: {
    now?: Date;
    mode?: 'partial' | 'complete';
  } = {},
): AggregateResult {
  const now = options.now ?? new Date();
  const mode = options.mode ?? 'complete';

  const results: ValidationResult[] = [];

  // CRITICAL: Complete mode requires method
  if (mode === 'complete' && !selection.method) {
    results.push({
      isValid: false,
      error: VALIDATION_ERRORS.METHOD_REQUIRED,
      field: 'method',
    });
  }

  // CRITICAL: Complete mode requires date
  if (mode === 'complete' && !selection.date) {
    results.push({
      isValid: false,
      error: VALIDATION_ERRORS.DATE_REQUIRED,
      field: 'date',
    });
  } else if (selection.date) {
    results.push(validateDate(selection, now));
  }

  // Slot validation (unchanged - handles method-based logic internally)
  results.push(validateSlot(selection, mode));

  const errors = results.filter((result) => !result.isValid);

  return {
    isValid: errors.length === 0,
    errors: errors
      .map((err) => err.error)
      .filter((error): error is string => error !== undefined),
    fieldErrors: errors.reduce(
      (acc, err) => {
        if (err.field && err.error) {
          acc[err.field] = err.error;
        }
        return acc;
      },
      {} as Record<string, string>,
    ),
    warnings: [],
  };
}
