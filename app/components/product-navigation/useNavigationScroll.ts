import {useState, useEffect, useCallback} from 'react';
import {NAVIGATION_CONFIG} from './constants';
import type {NavigationState, UseNavigationScrollOptions} from './types';
import {useClientHydrated} from '~/components/ClientOnly';

// Simple throttle using setTimeout
function throttle<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number,
): {fn: T; cancel: () => void} {
  let timeoutId: NodeJS.Timeout | null = null;
  let lastArgs: Parameters<T> | null = null;

  const throttledFn = ((...args: Parameters<T>) => {
    lastArgs = args;

    if (timeoutId === null) {
      timeoutId = setTimeout(() => {
        if (lastArgs) {
          fn(...lastArgs);
        }
        timeoutId = null;
        lastArgs = null;
      }, delay);
    }
  }) as T;

  const cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
      lastArgs = null;
    }
  };

  return {fn: throttledFn, cancel};
}

// Extract intersection ratio calculation for clarity
function calculateIntersectionRatio(
  rect: DOMRect,
  viewportHeight: number,
): number {
  const visibleTop = Math.max(rect.top, 0);
  const visibleBottom = Math.min(rect.bottom, viewportHeight);
  const visibleHeight = Math.max(0, visibleBottom - visibleTop);

  return Math.min(1, visibleHeight / rect.height);
}
export function useNavigationScroll({items}: UseNavigationScrollOptions) {
  const [state, setState] = useState<NavigationState>({
    activeId: null,
    sections: {},
  });

  const [viewportHeight, setViewportHeight] = useState(0);
  const hydrated = useClientHydrated();

  useEffect(() => {
    // Defer viewport detection until after hydration
    if (!hydrated || typeof window === 'undefined') return;

    const handleResize = () => {
      setViewportHeight(window.innerHeight);
    };

    handleResize();
    window.addEventListener('resize', handleResize, {passive: true});

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [hydrated]);

  const scrollToSection = useCallback((anchor: string) => {
    if (typeof window === 'undefined') return;

    try {
      const element = document.querySelector(anchor);
      if (!element) return;

      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      const newHash = anchor;
      if (window.location.hash !== newHash) {
        window.history.pushState(null, '', newHash);
      }
    } catch {
      // Gracefully fail - scroll operations should not crash the app
      return;
    }
  }, []);

  useEffect(() => {
    // Wait for hydration and valid viewport height before running calculations
    if (!hydrated || typeof window === 'undefined' || viewportHeight === 0)
      return;

    // Calculate alignment threshold using config constants
    const viewportThreshold = NAVIGATION_CONFIG.mobile.viewportThreshold; // 0.5 for middle alignment
    const alignmentThreshold = viewportHeight * viewportThreshold;

    const updateSectionPositions = () => {
      const nextSections: NavigationState['sections'] = {};

      items.forEach((item) => {
        const targetElement = document.querySelector(item.anchor);
        if (!targetElement || !(targetElement instanceof HTMLElement)) {
          return;
        }

        const targetRect = targetElement.getBoundingClientRect();
        const isIntersecting =
          targetRect.top < window.innerHeight && targetRect.bottom > 0;

        nextSections[item.id] = {
          isIntersecting,
          intersectionRatio: calculateIntersectionRatio(
            targetRect,
            window.innerHeight,
          ),
          top: targetRect.top,
          height: targetRect.height,
          midpoint: targetRect.top + targetRect.height / 2,
        };
      });

      const activeId = resolveActiveSection(
        items,
        nextSections,
        alignmentThreshold,
      );

      setState({
        activeId,
        sections: nextSections,
      });
    };

    // Throttle scroll and resize events
    const {fn: throttledUpdate, cancel: cancelThrottledUpdate} = throttle(
      updateSectionPositions,
      100,
    );

    // Initial position calculation
    updateSectionPositions();

    // Add event listeners
    window.addEventListener('scroll', throttledUpdate, {passive: true});
    window.addEventListener('resize', throttledUpdate, {passive: true});

    // Set initial active state from hash
    const currentHash = window.location.hash;
    if (currentHash) {
      const matchingItem = items.find((item) => item.anchor === currentHash);
      if (matchingItem) {
        setState((prevState) => ({
          ...prevState,
          activeId: matchingItem.id,
        }));
      }
    }

    // Handle hash changes
    const handleHashChange = () => {
      const newHash = window.location.hash;
      const matchingItem = items.find((item) => item.anchor === newHash);
      if (matchingItem) {
        setState((prevState) => ({
          ...prevState,
          activeId: matchingItem.id,
        }));

        const element = document.querySelector(newHash);
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      cancelThrottledUpdate();
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('scroll', throttledUpdate);
      window.removeEventListener('resize', throttledUpdate);
    };
  }, [hydrated, items, viewportHeight]);

  return {
    activeId: state.activeId,
    scrollToSection,
  };
}

function resolveActiveSection(
  items: UseNavigationScrollOptions['items'],
  sections: NavigationState['sections'],
  alignmentThreshold: number,
) {
  const entries = items
    .map((item) => {
      const section = sections[item.id];
      if (!section) return null;

      return {
        id: item.id,
        top: section.top,
        midpoint: section.midpoint,
        order: item.order,
      };
    })
    .filter(
      (
        entry,
      ): entry is {
        id: string;
        top: number;
        midpoint: number;
        order: number;
      } => entry !== null,
    );

  if (!entries.length) {
    return null;
  }

  // Handle edge case: if scrolled past all sections, keep last section active
  const lastEntry = entries[entries.length - 1];
  if (lastEntry && lastEntry.top < 0) {
    return lastEntry.id;
  }
  // Find the section whose midpoint is closest to the viewport center (alignmentThreshold)
  const closestToCenter = entries.reduce((closest, current) => {
    const closestDistance = Math.abs(closest.midpoint - alignmentThreshold);
    const currentDistance = Math.abs(current.midpoint - alignmentThreshold);

    return currentDistance < closestDistance ? current : closest;
  });

  return closestToCenter.id;
}
