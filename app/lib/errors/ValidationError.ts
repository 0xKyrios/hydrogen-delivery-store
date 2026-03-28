/**
 * Custom error class for validation failures
 * Used to distinguish validation errors (422) from network errors
 */
export class ValidationError extends Error {
  constructor(public fieldErrors: Record<string, string>) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}
