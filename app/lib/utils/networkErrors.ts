const NETWORK_ERROR_MESSAGES = [
  'Load failed',
  'Failed to fetch',
  'NetworkError when attempting to fetch resource.',
  'The Internet connection appears to be offline.',
];

export function getNetworkErrorMessage(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  if ('message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return null;
}

export function isTransientNetworkError(error: unknown): boolean {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }

  const message = getNetworkErrorMessage(error);
  if (!message) return false;

  return NETWORK_ERROR_MESSAGES.some((pattern) => message.includes(pattern));
}
