import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';

interface UseFocusTrapOptions {
  isActive: boolean;
  initialFocus?: RefObject<HTMLElement>;
  returnFocus?: boolean;
}

/**
 * Trap focus within a given container while the mobile menu is open.
 * Keeps behaviour consistent with the original Next.js implementation.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  {isActive, initialFocus, returnFocus = true}: UseFocusTrapOptions,
) {
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;

    previousActiveElement.current = document.activeElement as HTMLElement;

    const getFocusableElements = (): HTMLElement[] => {
      const focusableSelectors = [
        'a[href]',
        'button:not([disabled])',
        'textarea:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
      ].join(',');

      return Array.from(
        container.querySelectorAll<HTMLElement>(focusableSelectors),
      ).filter((el) => {
        const style = window.getComputedStyle(el);
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          el.offsetParent !== null
        );
      });
    };

    const focusableElements = getFocusableElements();

    if (focusableElements.length > 0) {
      if (initialFocus?.current) {
        initialFocus.current.focus();
      } else {
        focusableElements[0].focus();
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      if (focusable.length === 0) return;

      const currentIndex = focusable.findIndex(
        (el) => el === document.activeElement,
      );

      if (event.shiftKey) {
        if (currentIndex <= 0) {
          event.preventDefault();
          focusable[focusable.length - 1].focus();
        }
      } else if (currentIndex === focusable.length - 1) {
        event.preventDefault();
        focusable[0].focus();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        container.contains(event.target as Node) ||
        !container.contains(document.activeElement)
      ) {
        return;
      }

      const focusable = getFocusableElements();
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClickOutside);

      if (returnFocus && previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    };
  }, [containerRef, initialFocus, isActive, returnFocus]);
}
