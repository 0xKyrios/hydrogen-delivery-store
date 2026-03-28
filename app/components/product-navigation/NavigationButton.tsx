interface NavigationButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  variant: 'desktop' | 'mobile';
  className?: string;
}

const BASE_STYLES =
  'font-medium transition-all duration-200 focus:outline-none';
const ACTIVE_STYLES = 'bg-primary text-primary-foreground shadow-sm';
const INACTIVE_STYLES =
  'text-foreground/70 hover:bg-accent/10 hover:text-foreground';

const VARIANT_STYLES = {
  desktop:
    'group flex w-full items-center rounded-xl px-3.5 py-2.5 text-sm text-left leading-tight',
  mobile:
    'flex flex-1 items-center justify-center rounded-full px-2 py-1.5 text-[12px] leading-tight whitespace-nowrap',
} as const;

export function NavigationButton({
  label,
  isActive,
  onClick,
  variant,
  className,
}: NavigationButtonProps) {
  const stateStyles = isActive ? ACTIVE_STYLES : INACTIVE_STYLES;

  return (
    <button
      onClick={onClick}
      className={`${BASE_STYLES} ${VARIANT_STYLES[variant]} ${stateStyles} ${className ?? ''}`}
      aria-current={isActive ? 'page' : undefined}
    >
      {label}
    </button>
  );
}
