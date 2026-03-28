import {useEffect, useRef, useState} from 'react';

import {useClientHydrated} from '~/components/ClientOnly';

interface UseScrollVisibilityOptions {
  /** Scroll threshold in pixels (default: 50) */
  threshold?: number;
  /** When true, component is only visible after scrolling past threshold */
  requireScroll?: boolean;
}

export function useScrollVisibility(
  options: UseScrollVisibilityOptions = {},
): boolean {
  const {threshold = 50, requireScroll = false} = options;

  const [isPastThreshold, setIsPastThreshold] = useState(false);
  const hydrated = useClientHydrated();
  const isPastRef = useRef(false);

  useEffect(() => {
    if (!hydrated) return;

    if (!requireScroll) {
      isPastRef.current = false;
      setIsPastThreshold(false);
      return;
    }

    const handleScroll = () => {
      const past = window.scrollY > threshold;
      if (past !== isPastRef.current) {
        isPastRef.current = past;
        setIsPastThreshold(past);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});

    return () => window.removeEventListener('scroll', handleScroll);
  }, [hydrated, requireScroll, threshold]);

  return requireScroll ? isPastThreshold : true;
}
