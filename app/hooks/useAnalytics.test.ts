import {act, renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import type {Location} from 'react-router';
import {useAnalytics, usePageTracking} from './useAnalytics';

// Mock react-router's useLocation
const mockLocation: Location = {
  pathname: '/',
  search: '',
  hash: '',
  state: null,
  key: 'default',
};

vi.mock('react-router', () => ({
  useLocation: () => ({...mockLocation}),
}));

describe('useAnalytics', () => {
  beforeEach(() => {
    window.dataLayer = [];
    delete window.fbq;
    // Reset mock location
    mockLocation.pathname = '/';
    mockLocation.search = '';
  });

  it('tracks page view to both GTM and Meta Pixel', () => {
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    const {result} = renderHook(() => useAnalytics());

    result.current.trackPageView(
      {
        pathname: '/products',
        search: '',
        hash: '',
        state: null,
        key: 'test',
      } as Location,
      'Products Page',
    );

    // GTM tracking
    expect(window.dataLayer?.length).toBeGreaterThanOrEqual(1);
    const gtmEvent = window.dataLayer?.find((e) => e?.event === 'page_view');
    expect(gtmEvent).toBeDefined();
    expect(gtmEvent?.page_location).toBe('/products');

    // Meta Pixel tracking
    expect(fbq).toHaveBeenCalledWith('track', 'PageView');
  });

  it('does not include Meta-specific fields in GTM page_view', () => {
    const {result} = renderHook(() => useAnalytics());

    result.current.trackPageView(
      {
        pathname: '/products',
        search: '',
        hash: '',
        state: null,
        key: 'test',
      } as Location,
      'Products Page',
    );

    const gtmEvent = window.dataLayer?.find((e) => e?.event === 'page_view');
    expect(gtmEvent).not.toHaveProperty('content_ids');
    expect(gtmEvent).not.toHaveProperty('content_type');
  });
});

describe('usePageTracking', () => {
  beforeEach(() => {
    window.dataLayer = [];
    delete window.fbq;
    mockLocation.pathname = '/';
    mockLocation.search = '';
  });

  it('skips tracking when disabled', () => {
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    renderHook(() => usePageTracking(false));

    expect(window.dataLayer?.length).toBeFalsy();
    expect(fbq).not.toHaveBeenCalled();
  });

  it('tracks SPA route changes to both GTM and Meta after the delay', () => {
    vi.useFakeTimers();
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    const {rerender} = renderHook(() => usePageTracking(true));

    act(() => {
      mockLocation.pathname = '/products';
      rerender();
    });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    const gtmEvent = window.dataLayer?.find((e) => e?.event === 'page_view');
    expect(gtmEvent?.page_location).toBe('/products');
    expect(fbq).toHaveBeenCalledWith('track', 'PageView');

    vi.useRealTimers();
  });

  it('does not drop SPA page tracking when rerendered before the timer fires', () => {
    vi.useFakeTimers();
    const fbq = vi.fn();
    window.fbq = fbq as unknown as NonNullable<Window['fbq']>;

    const {rerender} = renderHook(() => usePageTracking(true));

    act(() => {
      mockLocation.pathname = '/products';
      rerender();
    });

    act(() => {
      rerender();
    });

    act(() => {
      vi.advanceTimersByTime(100);
    });

    const gtmEvents = window.dataLayer?.filter((e) => e?.event === 'page_view');
    expect(gtmEvents).toHaveLength(1);
    expect(gtmEvents?.[0]?.page_location).toBe('/products');
    expect(fbq).toHaveBeenCalledTimes(1);

    vi.useRealTimers();
  });
});
