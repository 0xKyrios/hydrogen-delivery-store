import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAnimationPreferences } from './useAnimationPreferences';

describe('useAnimationPreferences', () => {
  let originalInnerWidth: number;
  let originalMatchMedia: typeof window.matchMedia;

  function setWindowWidth(width: number) {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
  }

  function mockMatchMedia(prefersReducedMotion: boolean) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: prefersReducedMotion ? query === '(prefers-reduced-motion: reduce)' : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  }

  beforeEach(() => {
    originalInnerWidth = window.innerWidth;
    originalMatchMedia = window.matchMedia;
  });

  afterEach(() => {
    setWindowWidth(originalInnerWidth);
    window.matchMedia = originalMatchMedia;
  });

  it('should return instant durations when prefers-reduced-motion is enabled', () => {
    mockMatchMedia(true);

    const { result } = renderHook(() => useAnimationPreferences());

    expect(result.current.duration.warm).toBe(0);
    expect(result.current.duration.gentle).toBe(0);
    expect(result.current.stagger.organic).toBe(0);
    expect(result.current.animationsEnabled).toBe(false);
  });

  it('should use faster animations on mobile devices', () => {
    setWindowWidth(767);
    mockMatchMedia(false);

    const { result } = renderHook(() => useAnimationPreferences());

    expect(result.current.duration.warm).toBe(200);
    expect(result.current.animationsEnabled).toBe(true);
  });

  it('should return normal tokens on desktop without motion preference', () => {
    setWindowWidth(1024);
    mockMatchMedia(false);

    const { result } = renderHook(() => useAnimationPreferences());

    expect(result.current.duration.warm).toBe(250);
    expect(result.current.stagger.organic).toBe(125);
    expect(result.current.animationsEnabled).toBe(true);
  });

  it('should prioritize reduced motion over mobile optimizations', () => {
    setWindowWidth(375);
    mockMatchMedia(true);

    const { result } = renderHook(() => useAnimationPreferences());

    expect(result.current.duration.warm).toBe(0);
    expect(result.current.stagger.organic).toBe(0);
    expect(result.current.animationsEnabled).toBe(false);
  });

  it('only recalculates tokens when crossing the 768px breakpoint', () => {
    setWindowWidth(1024);
    mockMatchMedia(false);

    const { result } = renderHook(() => useAnimationPreferences());

    expect(result.current.duration.warm).toBe(250);

    act(() => {
      setWindowWidth(1000);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.duration.warm).toBe(250);

    act(() => {
      setWindowWidth(700);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.duration.warm).toBe(200);

    act(() => {
      setWindowWidth(500);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.duration.warm).toBe(200);

    act(() => {
      setWindowWidth(900);
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.duration.warm).toBe(250);
  });
});
