import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '~/components/icons/lucide';
import * as React from 'react';
import {DayButton, DayPicker, getDefaultClassNames} from 'react-day-picker';

import {Button, buttonVariants} from '~/components/ui/button';
import {cn} from '~/lib/utils';

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  fixedWeeks = true,
  captionLayout = 'label',
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      fixedWeeks={fixedWeeks}
      className={cn(
        'bg-background group/calendar p-1.5 sm:p-2 [--cell-size:1.8rem] sm:[--cell-size:2.25rem]',
        className,
      )}
      captionLayout={captionLayout}
      classNames={{
        root: cn('w-full', defaultClassNames.root),
        months: cn(
          'relative flex flex-col gap-2 pt-[--cell-size] md:flex-row',
          defaultClassNames.months,
        ),
        month: cn('flex w-full flex-col gap-2', defaultClassNames.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({variant: 'ghost'}),
          'h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50',
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({variant: 'ghost'}),
          'h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50',
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          'flex h-[--cell-size] w-full items-center justify-center px-[--cell-size]',
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          'flex h-[--cell-size] w-full items-center justify-center gap-1.5 text-sm font-medium',
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          'has-focus:border-ring border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] relative rounded-md border',
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn('absolute inset-0 opacity-0', defaultClassNames.dropdown),
        caption_label: cn(
          'select-none font-medium',
          captionLayout === 'label'
            ? 'text-sm'
            : '[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pl-2 pr-1 text-sm [&>svg]:size-3.5',
          defaultClassNames.caption_label,
        ),
        // Structural classes for stable table layout
        month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
        weekdays: cn('flex justify-between', defaultClassNames.weekdays),
        weekday: cn(
          'flex-1 text-muted-foreground select-none text-[0.65rem] sm:text-[0.75rem] font-normal text-center py-0.5 sm:py-1',
          defaultClassNames.weekday,
        ),
        weeks: cn('flex flex-col gap-0.5', defaultClassNames.weeks),
        week: cn('flex justify-between gap-0.5', defaultClassNames.week),
        week_number_header: cn(
          'w-[--cell-size] select-none',
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          'text-muted-foreground select-none text-[0.8rem]',
          defaultClassNames.week_number,
        ),
        day: cn(
          'group/day relative flex-1 p-0 text-center aspect-square select-none',
          defaultClassNames.day,
        ),
        range_start: cn(
          'bg-accent rounded-l-md',
          defaultClassNames.range_start,
        ),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn('bg-accent rounded-r-md', defaultClassNames.range_end),
        today: cn(
          'ring-1 ring-foreground/30 rounded-md data-[selected=true]:rounded-none',
          defaultClassNames.today,
        ),
        outside: cn(
          'text-muted-foreground/50 aria-selected:text-muted-foreground',
          defaultClassNames.outside,
        ),
        disabled: cn(
          'text-muted-foreground/40 opacity-50',
          defaultClassNames.disabled,
        ),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarChevron({
  className,
  orientation,
  ...props
}: {
  className?: string;
  orientation?: 'left' | 'right' | 'up' | 'down';
}) {
  if (orientation === 'left') {
    return <ChevronLeftIcon className={cn('size-4', className)} {...props} />;
  }

  if (orientation === 'right') {
    return <ChevronRightIcon className={cn('size-4', className)} {...props} />;
  }

  return <ChevronDownIcon className={cn('size-4', className)} {...props} />;
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();
  const ref = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const isSingleSelected =
    modifiers.selected &&
    !modifiers.range_start &&
    !modifiers.range_end &&
    !modifiers.range_middle;

  // Both indicators show when fresh is available alongside seasonal (not seasonal-only)
  const showBothIndicators =
    modifiers.fresh && modifiers.seasonal && !modifiers.seasonalOnly;

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected={modifiers.selected}
      data-selected-single={isSingleSelected}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-outside={modifiers.outside}
      data-disabled={modifiers.disabled}
      className={cn(
        // Single selection
        'data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground',
        'data-[selected-single=true]:hover:bg-primary/90 data-[selected-single=true]:hover:text-primary-foreground',
        // Range middle
        'data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground',
        'data-[range-middle=true]:rounded-none',
        // Range start
        'data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground',
        'data-[range-start=true]:hover:bg-primary/90 data-[range-start=true]:hover:text-primary-foreground',
        'data-[range-start=true]:rounded-md data-[range-start=true]:rounded-l-md',
        // Range end
        'data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground',
        'data-[range-end=true]:hover:bg-primary/90 data-[range-end=true]:hover:text-primary-foreground',
        'data-[range-end=true]:rounded-md data-[range-end=true]:rounded-r-md',
        // Outside days
        'data-[outside=true]:opacity-50',
        // Base styles
        'relative flex h-full w-full flex-col items-center justify-center gap-0.25 sm:gap-0.5 font-normal leading-none rounded-md',
        'focus-visible:ring-0 focus-visible:ring-offset-0',
        defaultClassNames.day,
        className,
      )}
      {...props}
    >
      {props.children}
      {/* Fresh roast indicator dot (orange/accent) */}
      {modifiers.fresh && !modifiers.seasonalOnly && (
        <IndicatorDot
          color="accent"
          position={showBothIndicators ? 'left' : 'center'}
        />
      )}
      {/* Seasonal event indicator dot (rose/festive) */}
      {modifiers.seasonal && (
        <IndicatorDot
          color="rose"
          position={showBothIndicators ? 'right' : 'center'}
        />
      )}
    </Button>
  );
}

function IndicatorDot({
  color,
  position,
}: {
  color: 'accent' | 'rose';
  position: 'left' | 'center' | 'right';
}) {
  const colorClass = color === 'accent' ? 'bg-accent' : 'bg-rose-500';

  function getPositionClass(): string {
    switch (position) {
      case 'left':
        return 'left-[calc(50%-4px)]';
      case 'right':
        return 'left-[calc(50%+4px)]';
      default:
        return 'left-1/2 -translate-x-1/2';
    }
  }

  return (
    <span
      className={cn(
        'absolute bottom-0.5 sm:bottom-1.5 size-[3px] sm:size-1 rounded-full',
        colorClass,
        getPositionClass(),
      )}
      aria-hidden="true"
    />
  );
}

export {Calendar};
