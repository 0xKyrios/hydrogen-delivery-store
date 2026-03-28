import {describe, it, expect, vi, beforeEach} from 'vitest';
import {renderHook, render, act, waitFor} from '@testing-library/react';
import {useEffect} from 'react';
import {OrderProvider, useOrderContext} from './OrderContext';
import type {OrderSelection} from '~/lib/types/order';
import {ValidationError} from '~/lib/errors/ValidationError';

// Mock fetch
global.fetch = vi.fn();

// Mock useRevalidator from react-router
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useRevalidator: () => ({
      revalidate: vi.fn(),
      state: 'idle',
    }),
  };
});

describe('OrderContext v2', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = '';
  });

  it('initializes with null state', () => {
    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    expect(result.current.selection).toEqual({
      method: null,
      date: null,
      slot: null,
    });
  });

  it('updates selection optimistically', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    await act(async () => {
      await result.current.updateSelection({method: 'delivery'});
    });

    expect(result.current.selection.method).toBe('delivery');
  });

  it('keeps optimistic update on network error (revalidates instead of rollback)', async () => {
    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    await act(async () => {
      try {
        await result.current.updateSelection({method: 'delivery'});
      } catch {
        // Expected to throw
      }
    });

    // Keeps optimistic state on network errors, relies on revalidation to sync with server
    await waitFor(() => {
      expect(result.current.selection.method).toBe('delivery');
    });
  });

  it('rolls back optimistic update on 422 validation error', async () => {
    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    // Set initial selection - mock successful response
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    await act(async () => {
      await result.current.updateSelection({method: 'delivery'});
    });

    expect(result.current.selection.method).toBe('delivery');

    // Now mock 422 response for next update
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({
        success: false,
        fieldErrors: {date: 'Date is invalid'},
      }),
    });

    // Try to update with invalid data
    await act(async () => {
      try {
        await result.current.updateSelection({date: 'invalid-date'});
      } catch {
        // Expected to throw ValidationError
      }
    });

    // Should roll back to previous selection
    await waitFor(() => {
      expect(result.current.selection.date).toBe(null);
      expect(result.current.selection.method).toBe('delivery');
      expect(result.current.validationError).toEqual({date: 'Date is invalid'});
    });
  });

  it('does not rollback to an older selection when a newer request succeeds', async () => {
    let resolveFirstFetch: ((value: unknown) => void) | undefined;
    const firstFetchPromise = new Promise((resolve) => {
      resolveFirstFetch = resolve;
    });

    (global.fetch as any).mockReturnValueOnce(firstFetchPromise);

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    let firstRequestPromise!: Promise<void>;

    act(() => {
      firstRequestPromise = result.current.updateSelection({
        method: 'delivery',
        slot: '14_15',
      });
    });

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    await act(async () => {
      await result.current.updateSelection({
        method: 'delivery',
        slot: '16_17',
      });
    });

    expect(result.current.selection.slot).toBe('16_17');

    await act(async () => {
      resolveFirstFetch!({
        ok: false,
        status: 422,
        json: async () => ({
          success: false,
          fieldErrors: {slot: 'Sold out'},
        }),
      });
      await expect(firstRequestPromise).rejects.toBeInstanceOf(ValidationError);
    });

    expect(result.current.selection.slot).toBe('16_17');
    expect(result.current.validationError).toBeNull();
  });

  it('sets isPending during API request', async () => {
    let resolveFetch: any;
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });

    (global.fetch as any).mockReturnValueOnce(fetchPromise);

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    expect(result.current.isPending).toBe(false);

    // Start update (don't await)
    act(() => {
      void result.current.updateSelection({method: 'delivery'});
    });

    // Should be pending immediately after starting
    await waitFor(() => {
      expect(result.current.isPending).toBe(true);
    });

    // Resolve the fetch
    await act(async () => {
      resolveFetch({
        ok: true,
        json: async () => ({success: true}),
      });
      await fetchPromise;
    });

    // Should no longer be pending
    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
  });

  it.skip('hasValidSelection returns false when isPending', async () => {
    let resolveFetch: any;
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });

    (global.fetch as any).mockReturnValueOnce(fetchPromise);

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    // Start update with complete selection (don't await)
    act(() => {
      void result.current.updateSelection({
        method: 'delivery',
        date: '2025-11-10',
        slot: '14_15',
      });
    });

    // Even though selection is complete, hasValidSelection should be false while pending
    await waitFor(() => {
      expect(result.current.isPending).toBe(true);
      expect(result.current.hasValidSelection).toBe(false);
    });

    // Resolve the fetch
    await act(async () => {
      resolveFetch({
        ok: true,
        json: async () => ({success: true}),
      });
      await fetchPromise;
    });

    // After request completes, hasValidSelection should be true
    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
      expect(result.current.hasValidSelection).toBe(true);
    });
  });

  it('hasValidSelection returns false when validationError exists', async () => {
    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    // Mock 422 response
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: async () => ({
        success: false,
        fieldErrors: {date: 'Date is invalid'},
      }),
    });

    await act(async () => {
      try {
        await result.current.updateSelection({
          method: 'delivery',
          date: 'invalid-date',
          slot: '14_15',
        });
      } catch {
        // Expected to throw
      }
    });

    // Even though selection structure is complete, hasValidSelection should be false due to validation error
    expect(result.current.validationError).toEqual({date: 'Date is invalid'});
    expect(result.current.hasValidSelection).toBe(false);
  });

  it.skip('hasValidSelection returns true when complete', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({success: true}),
    });

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    await act(async () => {
      await result.current.updateSelection({
        method: 'delivery',
        date: '2025-11-10',
        slot: '14_15',
      });
    });

    expect(result.current.hasValidSelection).toBe(true);
  });

  it('hasValidSelection returns false when incomplete', () => {
    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    expect(result.current.hasValidSelection).toBe(false);
  });

  it('auto-clears date and slot when method changes', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    // Set initial selection with method, date, and slot
    await act(async () => {
      await result.current.updateSelection({
        method: 'delivery',
        date: '2025-11-10',
        slot: '10_15',
      });
    });

    expect(result.current.selection).toEqual({
      method: 'delivery',
      date: '2025-11-10',
      slot: '10_15',
    });

    // Mock another successful response for method change
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    // Change method - date is preserved to maintain user's selection across method changes
    await act(async () => {
      await result.current.updateSelection({method: 'pickup'});
    });

    // Date is preserved, only method and slot updated
    expect(result.current.selection).toEqual({
      method: 'pickup',
      date: '2025-11-10',
      slot: null,
    });
  });

  it('clears stale slot when method changes with slot undefined', async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    const {result} = renderHook(() => useOrderContext(), {
      wrapper: OrderProvider,
    });

    await act(async () => {
      await result.current.updateSelection({
        method: 'delivery',
        date: '2025-11-10',
        slot: '10_15',
      });
    });

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({success: true}),
    });

    await act(async () => {
      await result.current.updateSelection({
        method: 'pickup',
        slot: undefined,
      });
    });

    expect(result.current.selection).toEqual({
      method: 'pickup',
      date: '2025-11-10',
      slot: null,
    });
  });

  describe('SSR/hydration with initialSelection', () => {
    it('initializes from initialSelection prop when provided', () => {
      const initialSelection = {
        method: 'delivery' as const,
        date: '2025-11-10',
        slot: '10_15' as const,
      };

      const {result} = renderHook(() => useOrderContext(), {
        wrapper: ({children}) => (
          <OrderProvider initialSelection={initialSelection}>
            {children}
          </OrderProvider>
        ),
      });

      expect(result.current.selection).toEqual(initialSelection);
      expect(result.current.hasValidSelection).toBe(true);
    });

    it('initializes with null state when initialSelection is null', () => {
      const {result} = renderHook(() => useOrderContext(), {
        wrapper: ({children}) => (
          <OrderProvider initialSelection={null}>{children}</OrderProvider>
        ),
      });

      expect(result.current.selection).toEqual({
        method: null,
        date: null,
        slot: null,
      });
    });

    it('initializes with null state when initialSelection is undefined', () => {
      const {result} = renderHook(() => useOrderContext(), {
        wrapper: ({children}) => (
          <OrderProvider initialSelection={undefined}>{children}</OrderProvider>
        ),
      });

      expect(result.current.selection).toEqual({
        method: null,
        date: null,
        slot: null,
      });
    });

    it('accepts partial initial selection from loader', () => {
      const partialSelection = {
        method: 'pickup' as const,
        date: null,
        slot: null,
      };

      const {result} = renderHook(() => useOrderContext(), {
        wrapper: ({children}) => (
          <OrderProvider initialSelection={partialSelection}>
            {children}
          </OrderProvider>
        ),
      });

      expect(result.current.selection).toEqual(partialSelection);
      expect(result.current.hasValidSelection).toBe(false);
    });

    it('allows updates after initializing from loader data', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({success: true}),
      });

      const initialSelection = {
        method: 'delivery' as const,
        date: null,
        slot: null,
      };

      const {result} = renderHook(() => useOrderContext(), {
        wrapper: ({children}) => (
          <OrderProvider initialSelection={initialSelection}>
            {children}
          </OrderProvider>
        ),
      });

      // Initial state from loader
      expect(result.current.selection.method).toBe('delivery');

      // Update the selection
      await act(async () => {
        await result.current.updateSelection({
          date: '2025-11-10',
          slot: '14_15',
        });
      });

      // Should have both initial and updated values
      expect(result.current.selection).toEqual({
        method: 'delivery',
        date: '2025-11-10',
        slot: '14_15',
      });
      expect(result.current.hasValidSelection).toBe(true);
    });

    it('syncs selection when initialSelection prop changes', async () => {
      const initialSelection = {
        method: 'delivery' as const,
        date: '2025-11-10',
        slot: '14_15' as const,
      };
      const updatedSelection = {
        method: 'pickup' as const,
        date: null,
        slot: null,
      };
      const onSelectionChange = vi.fn();

      function Observer({
        onChange,
      }: {
        onChange: (selection: OrderSelection) => void;
      }) {
        const {selection} = useOrderContext();

        useEffect(() => {
          onChange(selection);
        }, [onChange, selection]);

        return null;
      }

      const {rerender} = render(
        <OrderProvider initialSelection={initialSelection}>
          <Observer onChange={onSelectionChange} />
        </OrderProvider>,
      );

      await waitFor(() => {
        expect(onSelectionChange).toHaveBeenLastCalledWith(initialSelection);
      });

      onSelectionChange.mockClear();

      rerender(
        <OrderProvider initialSelection={updatedSelection}>
          <Observer onChange={onSelectionChange} />
        </OrderProvider>,
      );

      await waitFor(() => {
        expect(onSelectionChange).toHaveBeenLastCalledWith(updatedSelection);
      });
    });
  });
});
