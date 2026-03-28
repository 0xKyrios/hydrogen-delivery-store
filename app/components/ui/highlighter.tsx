import {useEffect, useRef} from 'react';
import type {ReactNode} from 'react';
import {useInView} from 'motion/react';
import {annotate} from 'rough-notation';
import type {RoughAnnotation} from 'rough-notation/lib/model';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';

type AnnotationAction =
  | 'highlight'
  | 'underline'
  | 'box'
  | 'circle'
  | 'strike-through'
  | 'crossed-off'
  | 'bracket';

interface HighlighterProps {
  children: ReactNode;
  action?: AnnotationAction;
  color?: string;
  strokeWidth?: number;
  animationDuration?: number;
  iterations?: number;
  padding?: number;
  multiline?: boolean;
  isView?: boolean;
}

export function Highlighter({
  children,
  action = 'highlight',
  color = 'var(--color-accent-light)',
  strokeWidth = 1.5,
  animationDuration = 600,
  iterations = 2,
  padding = 2,
  multiline = true,
  isView = false,
}: HighlighterProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const elementRef = useRef<HTMLSpanElement>(null);
  const annotationRef = useRef<RoughAnnotation | null>(null);
  const redrawFrameRef = useRef<number | null>(null);
  const stabilizeFrameRef = useRef<number | null>(null);
  const animPrefs = useAnimationPreferences();

  const isInView = useInView(elementRef, {
    once: true,
    margin: '-10%',
  });

  // If isView is false, always show. If isView is true, wait for inView
  const shouldShow = !isView || isInView;

  useEffect(() => {
    if (!shouldShow) return;

    const element = elementRef.current;
    if (!element) return;

    const animationsEnabled = animPrefs.animationsEnabled;
    const annotationConfig = {
      type: action,
      color,
      strokeWidth,
      animationDuration: animationsEnabled ? animationDuration : 0,
      iterations: animationsEnabled ? iterations : 1,
      padding,
      multiline,
      animate: animationsEnabled,
    };

    const annotation = annotate(element, annotationConfig);
    (
      annotation as unknown as {detachListeners?: () => void}
    ).detachListeners?.();
    annotationRef.current = annotation;

    let isActive = true;

    const scheduleRedraw = () => {
      if (!isActive) return;
      const activeAnnotation = annotationRef.current;
      if (!activeAnnotation) return;

      if (redrawFrameRef.current !== null) {
        cancelAnimationFrame(redrawFrameRef.current);
      }

      redrawFrameRef.current = requestAnimationFrame(() => {
        redrawFrameRef.current = null;
        if (!isActive) return;
        activeAnnotation.show();
      });
    };

    scheduleRedraw();

    const resizeObserver = new ResizeObserver(() => {
      scheduleRedraw();
    });

    resizeObserver.observe(element);
    if (wrapperRef.current) {
      resizeObserver.observe(wrapperRef.current);
    }

    const handleViewportChange = () => {
      scheduleRedraw();
    };

    window.addEventListener('resize', handleViewportChange, {passive: true});
    window.addEventListener('orientationchange', handleViewportChange, {
      passive: true,
    });

    if ('visualViewport' in window && window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange, {
        passive: true,
      });
      window.visualViewport.addEventListener('scroll', handleViewportChange, {
        passive: true,
      });
    }

    const startStabilizeWatch = () => {
      let frames = 0;
      let stableFrames = 0;
      let lastRect = element.getBoundingClientRect();

      const tick = () => {
        if (!isActive) return;

        const nextRect = element.getBoundingClientRect();
        const hasMoved =
          Math.abs(nextRect.x - lastRect.x) > 0.5 ||
          Math.abs(nextRect.y - lastRect.y) > 0.5 ||
          Math.abs(nextRect.width - lastRect.width) > 0.5 ||
          Math.abs(nextRect.height - lastRect.height) > 0.5;

        if (hasMoved) {
          lastRect = nextRect;
          stableFrames = 0;
          scheduleRedraw();
        } else {
          stableFrames += 1;
        }

        frames += 1;

        if (frames < 120 && stableFrames < 12) {
          stabilizeFrameRef.current = requestAnimationFrame(tick);
        } else {
          stabilizeFrameRef.current = null;
        }
      };

      stabilizeFrameRef.current = requestAnimationFrame(tick);
    };

    startStabilizeWatch();

    if ('fonts' in document) {
      void document.fonts.ready.then(
        () => {
          scheduleRedraw();
        },
        () => {},
      );
    }

    return () => {
      isActive = false;

      if (redrawFrameRef.current !== null) {
        cancelAnimationFrame(redrawFrameRef.current);
        redrawFrameRef.current = null;
      }

      if (stabilizeFrameRef.current !== null) {
        cancelAnimationFrame(stabilizeFrameRef.current);
        stabilizeFrameRef.current = null;
      }

      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', handleViewportChange);
      if ('visualViewport' in window && window.visualViewport) {
        window.visualViewport.removeEventListener(
          'resize',
          handleViewportChange,
        );
        window.visualViewport.removeEventListener(
          'scroll',
          handleViewportChange,
        );
      }

      resizeObserver.disconnect();

      annotationRef.current?.hide();
      annotationRef.current?.remove();
      annotationRef.current = null;
    };
  }, [
    shouldShow,
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
    animPrefs.animationsEnabled,
  ]);

  return (
    <span
      ref={wrapperRef}
      className="relative isolate inline-block bg-transparent"
    >
      <span ref={elementRef} className="relative inline-block">
        {children}
      </span>
    </span>
  );
}
