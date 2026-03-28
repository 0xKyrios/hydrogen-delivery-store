import {formatDisplayDateWithYear} from '~/lib/utils/dateFormatting';

/**
 * Sanitize request by removing unwanted query parameters
 */
export function sanitizeRequest(request: Request): Request {
  const url = new URL(request.url);
  // Preserve pagination params so Hydrogen's pagination helpers work correctly
  const allowedParams = new Set(['page', 'cursor', 'direction']);

  let shouldSanitize = false;

  for (const key of Array.from(url.searchParams.keys())) {
    if (!allowedParams.has(key)) {
      url.searchParams.delete(key);
      shouldSanitize = true;
    }
  }

  if (!shouldSanitize) {
    return request;
  }

  return new Request(url.toString(), request);
}

/**
 * Format article date for display
 */
export function formatArticleDate(
  date: string | Date | null | undefined,
): string {
  if (!date) return '';

  return formatDisplayDateWithYear(new Date(date));
}
