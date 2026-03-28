import type {OrderSelection} from '~/lib/types/order';
import {
  isOrderSelectionComplete,
  normalizeSelectionInput,
  validateSelection,
} from './orderSelectionValidation';

/**
 * Server-side validation for order selection from API requests
 * Includes additional security checks and sanitization
 */
export function validateOrderSelectionRequest(
  body: unknown,
  previousSelection?: OrderSelection,
):
  | {success: true; selection: OrderSelection}
  | {success: false; errors: Record<string, string>} {
  // Basic type guard
  if (!body || typeof body !== 'object') {
    return {
      success: false,
      errors: {general: 'Invalid request body'},
    };
  }

  const payload = body as Record<string, unknown>;
  const rawSelection =
    typeof payload.selection === 'object' && payload.selection
      ? (payload.selection as Partial<OrderSelection>)
      : (body as Partial<OrderSelection>);

  // Normalize input
  const selection = normalizeSelectionInput(rawSelection, previousSelection);

  const validationMode = isOrderSelectionComplete(selection)
    ? 'complete'
    : 'partial';

  // Validate selection
  const validationResult = validateSelection(
    selection,
    {mode: validationMode},
  );

  if (!validationResult.isValid) {
    return {
      success: false,
      errors: validationResult.fieldErrors,
    };
  }

  return {
    success: true,
    selection,
  };
}

/**
 * Sanitizes order selection for cookie storage
 * Removes incompatible fields and ensures data integrity
 */
export function sanitizeSelectionForCookie(
  selection: OrderSelection,
): OrderSelection {
  const sanitized = normalizeSelectionInput(selection);

  // Ensure slot is only set if date is valid
  if (!sanitized.date) {
    sanitized.slot = null;
  }

  return sanitized;
}
