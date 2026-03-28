import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useLocation} from 'react-router';
import {useClientHydrated} from '~/components/ClientOnly';

interface UseHeaderStateOptions {
  /**
   * Enable transparent header mode for immersive hero sections.
   * When true, header is transparent until user scrolls.
   */
  transparentMode?: boolean;
}

export function useHeaderState(options: UseHeaderStateOptions = {}) {
  const {transparentMode = false} = options;
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const hydrated = useClientHydrated();

  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const hasScrolledRef = useRef(false);

  // rAF-based scroll detection with deduped state updates
  useEffect(() => {
    if (!hydrated) return;

    const scrollThreshold = transparentMode ? 50 : 12;
    let frameId: number | null = null;

    const updateScrollState = () => {
      const nextHasScrolled = window.scrollY > scrollThreshold;
      if (nextHasScrolled !== hasScrolledRef.current) {
        hasScrolledRef.current = nextHasScrolled;
        setHasScrolled(nextHasScrolled);
      }
    };

    const handleScroll = () => {
      if (frameId !== null) return;
      frameId = requestAnimationFrame(() => {
        frameId = null;
        updateScrollState();
      });
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, {passive: true});

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hydrated, transparentMode]);

  // Body scroll lock when mobile menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) {
      document.body.style.overflow = '';
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  // Escape key handling
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const headerClasses = useMemo(() => {
    if (transparentMode) {
      // Transparent mode: transparent when at top, solid when scrolled
      const baseClasses =
        'fixed top-0 z-40 w-full transition-all duration-150 ease-out';

      if (hasScrolled) {
        // Scrolled: solid white background
        return `${baseClasses} bg-white/95 backdrop-blur-md border-b border-border/40 shadow-sm`;
      }
      // At top: fully transparent
      return `${baseClasses} bg-transparent border-b border-transparent`;
    }

    // Default mode: always solid
    const baseClasses =
      'sticky top-0 z-40 w-full border-b border-border/30 bg-background/95 transition-[border-color,box-shadow]';

    return `${baseClasses} ${hasScrolled ? 'border-border/60 shadow-md' : ''}`;
  }, [hasScrolled, transparentMode]);

  // Determine if we're in "light" mode (transparent over dark hero) or "dark" mode (solid header)
  const isLightMode = transparentMode && !hasScrolled;

  return {
    // State
    isMobileMenuOpen,
    hasScrolled,
    headerClasses,
    isLightMode,
    transparentMode,

    // Refs
    mobileMenuButtonRef,

    // Handlers
    closeMobileMenu,
    toggleMobileMenu,
  };
}
