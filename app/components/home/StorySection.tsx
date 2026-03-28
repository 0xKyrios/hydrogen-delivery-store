import {AnimatedSection} from './AnimatedSection';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';

const STORY_IMAGE = '/images/placeholder.svg';

export function StorySection() {
  const animPrefs = useAnimationPreferences();

  return (
    <section className="w-full bg-background py-8 md:py-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 lg:flex-row-reverse lg:items-center md:gap-12 lg:gap-16">
        <div className="flex-1 space-y-7 text-foreground">
          <AnimatedSection
            animation="blur"
            direction="up"
            duration={animPrefs.duration.warm / 1000}
            delay={0}
            inView
            fallback={
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-accent">
                Our Story
              </p>
            }
          >
            <p className="text-sm font-semibold uppercase tracking-[0.4em] text-accent">
              Our Story
            </p>
          </AnimatedSection>
          <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Welcome to Our Store
          </h2>
          <div className="space-y-6 text-lg leading-relaxed text-foreground/80">
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris.
            </p>
            <p>
              Duis aute irure dolor in reprehenderit in voluptate velit esse
              cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
              cupidatat non proident, sunt in culpa qui officia deserunt.
            </p>
          </div>
          <a
            href="/about"
            className="inline-flex items-center text-base font-semibold text-primary transition hover:text-primary/80"
          >
            Read our full story →
          </a>
        </div>
        <div className="flex-1">
          <AnimatedSection
            animation="blur"
            delay={animPrefs.stagger.organic / 1000}
            duration={animPrefs.duration.gentle / 1000}
            direction="right"
            inView
            fallback={
              <div className="relative aspect-4/3 overflow-hidden rounded-3xl shadow-2xl">
                <img
                  src={STORY_IMAGE}
                  alt="Placeholder brand story illustration"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            }
          >
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl shadow-2xl">
              <img
                src={STORY_IMAGE}
                alt="Placeholder brand story illustration"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
