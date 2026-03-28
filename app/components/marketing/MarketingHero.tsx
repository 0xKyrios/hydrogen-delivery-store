import {cn} from '~/lib/utils';

interface MarketingHeroProps {
  subtitle?: string;
  title: string;
  description?: string;
  className?: string;
}

export function MarketingHero({
  subtitle,
  title,
  description,
  className,
}: MarketingHeroProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center pt-0 pb-8 md:pb-10 lg:pb-12',
        className,
      )}
    >
      {subtitle && (
        <p className="m-0 mb-2 text-[11px] uppercase tracking-[0.24em] text-foreground/60">
          {subtitle}
        </p>
      )}
      <h1 className="m-0 text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="m-0 mt-3 max-w-2xl text-base leading-relaxed text-foreground/70 md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
