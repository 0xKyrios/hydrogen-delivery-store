import {useState, useEffect, useRef} from 'react';
import {animation} from '~/lib/constants/animation';
import {useClientHydrated} from '~/components/ClientOnly';

export interface AnimationPreferences {
  duration: Record<string, number>;
  stagger: Record<string, number>;
  easing: Record<string, string>;
  animationsEnabled: boolean;
}

type PreferenceOptions = {
  prefersReducedMotion: boolean;
  isMobile: boolean;
};

const createAnimationPreferences = ({
  prefersReducedMotion,
  isMobile,
}: PreferenceOptions): AnimationPreferences => {
  if (prefersReducedMotion) {
    return {
      duration: {
        quick: 0,
        warm: 0,
        gentle: 0,
      },
      stagger: {
        cascade: 0,
        organic: 0,
      },
      easing: {},
      animationsEnabled: false,
    };
  }

  if (isMobile) {
    return {
      duration: {
        quick: 100,
        warm: 200,
        gentle: 300,
      },
      stagger: {
        ...animation.stagger,
        organic: 50,
        cascade: 50,
      },
      easing: {},
      animationsEnabled: true,
    };
  }

  return {
    duration: animation.duration,
    stagger: animation.stagger,
    easing: {},
    animationsEnabled: true,
  };
};

const initialPreferences = createAnimationPreferences({
  prefersReducedMotion: false,
  isMobile: false,
});

export function useAnimationPreferences(): AnimationPreferences {
  const [prefs, setPrefs] = useState<AnimationPreferences>(initialPreferences);
  const hydrated = useClientHydrated();
  const lastPrefsRef = useRef<string>(JSON.stringify(initialPreferences));

  useEffect(() => {
    // Only run after hydration and on client
    if (!hydrated || typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const getIsMobile = () => window.innerWidth < 768;

    const updatePreferences = () => {
      const newPrefs = createAnimationPreferences({
        prefersReducedMotion: mediaQuery.matches,
        isMobile: getIsMobile(),
      });

      const newPrefsString = JSON.stringify(newPrefs);
      if (newPrefsString !== lastPrefsRef.current) {
        lastPrefsRef.current = newPrefsString;
        setPrefs(newPrefs);
      }
    };

    // Initial check
    updatePreferences();

    const handleMotionChange = () => updatePreferences();

    let lastIsMobile = getIsMobile();
    const handleResize = () => {
      const nextIsMobile = getIsMobile();
      if (nextIsMobile === lastIsMobile) return;
      lastIsMobile = nextIsMobile;
      updatePreferences();
    };

    const cleanupMotionListener = (() => {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleMotionChange);
        return () =>
          mediaQuery.removeEventListener?.('change', handleMotionChange);
      }

      if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(handleMotionChange);
        return () => mediaQuery.removeListener?.(handleMotionChange);
      }

      return () => {};
    })();

    window.addEventListener('resize', handleResize);

    return () => {
      cleanupMotionListener();
      window.removeEventListener('resize', handleResize);
    };
  }, [hydrated]);

  // Return default state during hydration to prevent mismatch
  return hydrated ? prefs : initialPreferences;
}
