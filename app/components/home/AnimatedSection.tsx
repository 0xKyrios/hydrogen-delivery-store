import {ClientOnly} from '~/components/ClientOnly';
import {TextAnimate} from '~/components/ui/text-animate';
import {BlurFade} from '~/components/ui/blur-fade';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';
import {createElement, type ReactNode} from 'react';

interface AnimatedSectionProps {
  children: ReactNode;
  fallback?: ReactNode;
  animation?: 'text' | 'blur';
  duration?: number;
  delay?: number;
  staggerDelay?: number;
  className?: string;
  startOnView?: boolean;
  inView?: boolean;
  by?: 'word' | 'character';
  direction?: 'up' | 'down' | 'left' | 'right';
  as?: keyof JSX.IntrinsicElements;
}

export function AnimatedSection({
  children,
  fallback,
  animation = 'blur',
  duration,
  delay = 0,
  staggerDelay = 0,
  className,
  startOnView = true,
  inView = true,
  by = 'word',
  direction = 'up',
  as = 'div',
}: AnimatedSectionProps) {
  const animPrefs = useAnimationPreferences();
  const animationDuration = duration || animPrefs.duration.warm / 1000;
  const fallbackContent =
    fallback ?? createElement(as, {className}, children);

  if (!animPrefs.animationsEnabled) {
    return <>{fallbackContent}</>;
  }

  return (
    <ClientOnly fallback={fallbackContent}>
      {animation === 'text' ? (
        <TextAnimate
          as={as}
          animation="blurInUp"
          by={by}
          duration={animationDuration}
          delay={delay}
          startOnView={startOnView}
          animationEnabled={animPrefs.animationsEnabled}
          className={className}
        >
          {typeof children === 'string' ? children : ''}
        </TextAnimate>
      ) : (
        <BlurFade
          duration={animationDuration}
          delay={delay + staggerDelay}
          inView={inView}
          direction={direction}
          animationEnabled={animPrefs.animationsEnabled}
          className={className}
        >
          {fallbackContent}
        </BlurFade>
      )}
    </ClientOnly>
  );
}
