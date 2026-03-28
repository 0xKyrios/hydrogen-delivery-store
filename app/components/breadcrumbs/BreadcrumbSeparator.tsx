import * as Separator from '@radix-ui/react-separator';
import {cva, type VariantProps} from 'class-variance-authority';

const breadcrumbSeparatorVariants = cva('text-accent/50 select-none', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

interface BreadcrumbSeparatorProps
  extends VariantProps<typeof breadcrumbSeparatorVariants> {
  className?: string;
}

export function BreadcrumbSeparator({size, className}: BreadcrumbSeparatorProps) {
  return (
    <Separator.Root
      decorative
      orientation="horizontal"
      className={breadcrumbSeparatorVariants({size, className})}
      aria-hidden="true"
    >
      /
    </Separator.Root>
  );
}
