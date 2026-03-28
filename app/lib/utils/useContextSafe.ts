/**
 * Safely call a context hook with a fallback value.
 * Returns the fallback when the hook throws (e.g., when used outside a provider).
 *
 * @param useContextHook - The context hook function to call
 * @param fallback - The fallback value to return if the hook throws
 * @returns The context value or the fallback
 */
export function useContextSafe<T>(useContextHook: () => T, fallback: T): T {
  try {
    return useContextHook();
  } catch {
    return fallback;
  }
}
