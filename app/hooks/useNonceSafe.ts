import {useNonce} from '@shopify/hydrogen';

/**
 * Safely obtain a CSP nonce, falling back to `undefined` when the
 * Hydrogen `useNonce` hook is unavailable (e.g. during hydration recovery
 * or in test environments).
 */
export function useNonceSafe(): string | undefined {
  try {
    const nonce = useNonce();
    return nonce ?? undefined;
  } catch {
    // useNonce throws during hydration recovery or in test environments
    return undefined;
  }
}
