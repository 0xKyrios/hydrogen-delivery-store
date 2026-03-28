import type {
  OrderSelection,
  FulfillmentMethod,
  TimeSlot,
} from '~/lib/types/order';
import {
  normalizeSelectionInput,
  validateSelection,
  isOrderSelectionComplete,
} from './orderSelectionValidation';
import {ORDER_COOKIE_NAME} from '~/lib/config/orderLogic';
import {ORDER_WARNING_PREFIXES} from '~/lib/constants/orderWarnings';
import {logger} from '~/lib/utils/logger.server';
const MAX_AGE = 60 * 60 * 24;

export async function parseOrderCookie(
  request: Request,
): Promise<{selection: OrderSelection | null; warnings: string[]}> {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return {selection: null, warnings: []};

  const cookies = parseCookie(cookieHeader);
  const value = cookies[ORDER_COOKIE_NAME];
  if (!value) return {selection: null, warnings: []};

  try {
    const params = new URLSearchParams(value);
    const method = (params.get('m') as FulfillmentMethod | null) ?? null;
    if (!method) return {selection: null, warnings: []};

    const date = params.get('d')?.trim() || null;
    const slot = (params.get('s')?.trim() as TimeSlot) || null;

    const rawSelection = {
      method,
      date,
      slot,
    };

    // Normalize and validate the selection
    const normalizedSelection = normalizeSelectionInput(rawSelection);
    const validationMode = isOrderSelectionComplete(normalizedSelection)
      ? 'complete'
      : 'partial';
    const validation = validateSelection(normalizedSelection, {
      mode: validationMode,
    });

    if (!validation.isValid) {
      // Clear invalid fields and add warnings
      const clearedSelection = {...normalizedSelection};
      const warnings: string[] = [];

      if (validation.fieldErrors.date) {
        clearedSelection.date = null;
        clearedSelection.slot = null;
        warnings.push(
          `${ORDER_WARNING_PREFIXES.invalidDateCleared}: ${validation.fieldErrors.date}`,
        );
      }

      if (validation.fieldErrors.slot) {
        clearedSelection.slot = null;
        warnings.push(
          `${ORDER_WARNING_PREFIXES.invalidTimeSlotCleared}: ${validation.fieldErrors.slot}`,
        );
      }

      if (validation.fieldErrors.method) {
        return {
          selection: null,
          warnings: [`Invalid method: ${validation.fieldErrors.method}`],
        };
      }

      return {
        selection: clearedSelection,
        warnings: [...warnings, ...validation.warnings],
      };
    }

    return {
      selection: normalizedSelection,
      warnings: validation.warnings,
    };
  } catch (error) {
    logger.error('Error parsing order cookie:', error);
    return {selection: null, warnings: ['Cookie parsing failed']};
  }
}

export function serializeOrderCookie(selection: OrderSelection): string {
  // Sanitize selection before serializing
  const sanitized = normalizeSelectionInput(selection);

  // Only include slot if date is valid
  if (!sanitized.date) {
    sanitized.slot = null;
  }

  const params = new URLSearchParams();
  params.set('m', sanitized.method || '');

  if (sanitized.date) {
    params.set('d', sanitized.date);
  }

  if (sanitized.slot) {
    params.set('s', sanitized.slot);
  }

  return serializeCookie(ORDER_COOKIE_NAME, params.toString(), {
    maxAge: MAX_AGE,
    path: '/',
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    httpOnly: false,
  });
}

function parseCookie(cookieHeader: string): Record<string, string> {
  return Object.fromEntries(
    cookieHeader.split(';').map((cookie) => {
      const [key, ...value] = cookie.trim().split('=');
      return [key, value.join('=')];
    }),
  );
}

interface CookieOptions {
  maxAge?: number;
  path?: string;
  sameSite?: 'lax' | 'strict' | 'none';
  secure?: boolean;
  httpOnly?: boolean;
}

function serializeCookie(
  name: string,
  value: string,
  options: CookieOptions,
): string {
  const parts = [`${name}=${value}`];
  if (options.maxAge) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options.secure) parts.push('Secure');
  if (options.httpOnly) parts.push('HttpOnly');
  return parts.join('; ');
}
