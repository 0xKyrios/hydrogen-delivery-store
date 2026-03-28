import {Link} from 'react-router';
import {cva, type VariantProps} from 'class-variance-authority';

const breadcrumbItemVariants = cva('transition-colors duration-200', {
  variants: {
    variant: {
      link: 'text-accent hover:text-primary focus:text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 rounded-sm',
      current: 'text-foreground font-medium',
    },
    size: {
      sm: 'text-[11px] sm:text-xs',
      md: 'text-xs sm:text-sm',
    },
  },
  defaultVariants: {
    variant: 'link',
    size: 'md',
  },
});

interface BreadcrumbItemProps
  extends VariantProps<typeof breadcrumbItemVariants> {
  label: string;
  href?: string;
  isCurrent?: boolean;
  className?: string;
}

export function BreadcrumbItem({
  label,
  href,
  isCurrent,
  variant,
  size,
  className,
}: BreadcrumbItemProps) {
  const itemVariant = isCurrent ? 'current' : variant;
  const itemSize = size;

  if (isCurrent || !href) {
    return (
      <span
        className={breadcrumbItemVariants({
          variant: itemVariant,
          size: itemSize,
          className,
        })}
        aria-current={isCurrent ? 'page' : undefined}
      >
        {label}
      </span>
    );
  }

  return (
    <Link
      to={href}
      className={breadcrumbItemVariants({
        variant: itemVariant,
        size: itemSize,
        className,
      })}
    >
      {label}
    </Link>
  );
}
export type {BreadcrumbItemProps};
