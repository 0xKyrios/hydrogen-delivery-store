import * as React from 'react';
import * as TogglePrimitive from '@radix-ui/react-toggle';
import {cva, type VariantProps} from 'class-variance-authority';

import {cn} from '~/lib/utils';

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium hover:bg-muted hover:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive whitespace-nowrap",
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline:
          'border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground',
        productOption:
          'border border-border bg-card shadow-sm hover:border-primary/60 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground rounded-md md:rounded-lg',
        orderFlow:
          'border-2 bg-transparent text-foreground hover:bg-surface-50 hover:text-foreground hover:border-border data-[state=on]:bg-primary/10 data-[state=on]:text-foreground data-[state=on]:border-primary',
        quickAdd:
          'border border-border/60 bg-transparent text-foreground hover:bg-surface-50 hover:text-foreground hover:border-border/70 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:border-primary data-[state=on]:shadow-sm rounded-md md:rounded-lg',
      },
      size: {
        default: 'h-9 px-2 min-w-9',
        sm: 'h-8 px-2 min-w-8',
        lg: 'h-9 px-2.5 min-w-12 md:h-10 md:px-3 md:min-w-16',
        productOption: 'h-9 px-2.5 min-w-12 md:h-10 md:px-3 md:min-w-16',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({variant, size, className}))}
      {...props}
    />
  );
}

export {Toggle, toggleVariants};
