import {Link} from 'react-router';
import {GoogleMapsStar} from '~/components/ui/GoogleMapsStar';
import {GoogleIcon} from '~/components/ui/GoogleIcon';
import {BlurFade} from '~/components/ui/blur-fade';
import {Button} from '~/components/ui/button';
import {useAnimationPreferences} from '~/lib/hooks/useAnimationPreferences';
import {ClientOnly} from '~/components/ClientOnly';
import {
  HERO_DESKTOP_FALLBACK,
  HERO_DESKTOP_SRC_SET,
  HERO_MOBILE_SRC_SET,
} from '~/lib/config/heroImages';

const STAR_KEYS = ['star-1', 'star-2', 'star-3', 'star-4', 'star-5'] as const;

export function HeroSection() {
  const animPrefs = useAnimationPreferences();
  const {tight, cascade, organic, relaxed} = animPrefs.stagger;

  const HeadlineContent = () => (
    <h1 className="flex flex-col items-center gap-2 md:gap-4 drop-shadow-md">
      <span className="font-sans font-medium text-sm md:text-base lg:text-lg text-white/90 tracking-[0.2em] uppercase">
        Welcome
      </span>
      <span className="font-serif font-medium italic text-4xl md:text-5xl lg:text-6xl xl:text-7xl text-white tracking-tight">
        Quality Products & Service
      </span>
    </h1>
  );

  const SubheadContent = () => (
    <p className="text-base md:text-lg text-white/80 max-w-lg mx-auto leading-relaxed font-light">
      Discover our carefully selected products, designed for quality and
      convenience. Shop now for pickup or delivery.
    </p>
  );

  const CTAButtons = () => (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
      <Button
        asChild
        variant="cta"
        size="xl"
        className="min-w-[200px] font-bold uppercase tracking-wide shadow-2xl transition-all hover:scale-[1.05] hover:shadow-3xl"
      >
        <Link to="/products">SHOP NOW</Link>
      </Button>
    </div>
  );

  const TrustBadge = () => (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-black/85 px-3 py-1.5 shadow-lg backdrop-blur-sm">
      <span className="text-xs font-semibold tracking-tight text-white">
        5.0
      </span>
      <div className="flex gap-0" aria-label="5 star rating">
        {STAR_KEYS.map((key) => (
          <GoogleMapsStar key={key} size={14} className="text-yellow-400" />
        ))}
      </div>
      <span className="text-xs text-white/70">on</span>
      <GoogleIcon size={14} />
    </div>
  );

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={HERO_MOBILE_SRC_SET}
            sizes="100vw"
          />
          <img
            src={HERO_DESKTOP_FALLBACK}
            srcSet={HERO_DESKTOP_SRC_SET}
            sizes="100vw"
            alt="Featured products showcase"
            loading="eager"
            width={1920}
            height={1072}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[center_top] scale-100 animate-slow-zoom md:object-center md:scale-105"
          />
        </picture>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/60 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center pt-28 md:pt-20 pb-16">
        <div className="mb-2 md:mb-4">
          <ClientOnly fallback={<TrustBadge />}>
            <BlurFade
              duration={animPrefs.duration.gentle / 1000}
              delay={tight / 1000}
              direction="up"
              animationEnabled={animPrefs.animationsEnabled}
            >
              <TrustBadge />
            </BlurFade>
          </ClientOnly>
        </div>

        <div className="mb-3 md:mb-6">
          <ClientOnly fallback={<HeadlineContent />}>
            <BlurFade
              duration={animPrefs.duration.warm / 1000}
              delay={cascade / 1000}
              direction="up"
              animationEnabled={animPrefs.animationsEnabled}
            >
              <HeadlineContent />
            </BlurFade>
          </ClientOnly>
        </div>

        <div className="mb-5 md:mb-8">
          <ClientOnly fallback={<SubheadContent />}>
            <BlurFade
              duration={animPrefs.duration.warm / 1000}
              delay={organic / 1000}
              direction="up"
              animationEnabled={animPrefs.animationsEnabled}
            >
              <SubheadContent />
            </BlurFade>
          </ClientOnly>
        </div>

        <ClientOnly fallback={<CTAButtons />}>
          <BlurFade
            duration={animPrefs.duration.warm / 1000}
            delay={relaxed / 1000}
            direction="up"
            animationEnabled={animPrefs.animationsEnabled}
          >
            <CTAButtons />
          </BlurFade>
        </ClientOnly>
      </div>
    </section>
  );
}
