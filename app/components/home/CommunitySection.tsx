import {AnimatedSection} from './AnimatedSection';
import {SocialIcons} from './SocialIcons';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';

export function CommunitySection() {
  const animPrefs = useAnimationPreferences();

  return (
    <section className="py-8 md:py-16 bg-secondary">
      <div className="max-w-2xl mx-auto px-4 text-center">
        {/* Header */}
        <AnimatedSection
          animation="blur"
          direction="up"
          duration={animPrefs.duration.warm / 1000}
          inView
          fallback={
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 text-secondary-foreground">
              Follow Our Journey
            </h2>
          }
        >
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 text-secondary-foreground">
            Follow Our Journey
          </h2>
        </AnimatedSection>

        <p className="text-lg md:text-xl text-secondary-foreground mb-8">
          Be part of our story and get first dibs on new creations.
        </p>

        {/* Social Media Buttons */}
        <SocialIcons size="lg" />
      </div>
    </section>
  );
}
