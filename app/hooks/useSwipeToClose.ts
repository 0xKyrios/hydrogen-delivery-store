import {useRef, useCallback, useEffect, useState} from 'react';
import {useClientHydrated} from '~/components/ClientOnly';

interface SwipeToCloseOptions {
  onClose: () => void;
  threshold?: number;
  enabled?: boolean;
  direction?: 'left' | 'right';
}

export function useSwipeToClose({
  onClose,
  threshold = 50,
  enabled = true,
  direction = 'left',
}: SwipeToCloseOptions) {
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const hydrated = useClientHydrated();

  useEffect(() => {
    // Defer media query detection until after hydration
    if (!hydrated || typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [hydrated]);

  const swipeEnabled = enabled && !prefersReducedMotion;
  const minSwipeDistance = threshold;

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (!swipeEnabled || !e.targetTouches[0]) return;

      touchEnd.current = null;
      touchStart.current = e.targetTouches[0].clientX;
    },
    [swipeEnabled],
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!swipeEnabled || !touchStart.current || !e.targetTouches[0]) return;

      touchEnd.current = e.targetTouches[0].clientX;
    },
    [swipeEnabled],
  );

  const onTouchEnd = useCallback(() => {
    if (
      !swipeEnabled ||
      touchStart.current === null ||
      touchEnd.current === null
    )
      return;

    const startX = touchStart.current;
    const endX = touchEnd.current;
    const distance = endX - startX;

    const shouldClose =
      direction === 'left'
        ? distance < -minSwipeDistance
        : distance > minSwipeDistance;

    if (shouldClose) {
      onClose();
    }

    touchStart.current = null;
    touchEnd.current = null;
  }, [swipeEnabled, onClose, minSwipeDistance, direction]);

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  };
}
