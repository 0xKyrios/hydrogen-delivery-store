import {Children, Fragment, cloneElement, isValidElement, useMemo} from 'react';
import type {ReactElement, ReactNode} from 'react';

import {cn} from '~/lib/utils';

interface MarqueeProps {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children?: ReactNode;
  vertical?: boolean;
  repeat?: number;
  [key: string]: any;
}

export function Marquee({
  className,
  reverse,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  const cloneCount = Math.max(1, repeat);
  const clones = useMemo(() => Array.from({length: cloneCount}, (_, cloneIndex) =>
    Children.map(children, (child, childIndex) => {
      const baseKey =
        child != null && typeof child === 'object' && 'key' in child && child.key != null
          ? child.key.toString()
          : `marquee-item-${childIndex}`;
      const key = cloneIndex === 0 ? baseKey : `${baseKey}-clone-${cloneIndex}`;
      const isClone = cloneIndex > 0;

      if (isValidElement(child)) {
        return cloneElement(child as ReactElement, {
          key,
          ...(isClone ? {'aria-hidden': true, tabIndex: -1} : {}),
        });
      }

      if (isClone) {
        return (
          <span key={key} aria-hidden tabIndex={-1}>
            {child}
          </span>
        );
      }

      return <Fragment key={key}>{child}</Fragment>;
    }),
  ).flat(), [cloneCount, children]);

  const trackClassName = cn(
    'flex shrink-0 w-max [gap:var(--gap)]',
    {
      'flex-row animate-marquee': !vertical,
      'flex-col animate-marquee-vertical': vertical,
      'group-hover:[animation-play-state:paused]': pauseOnHover,
      '[animation-direction:reverse]': reverse,
    },
  );

  return (
    <div
      {...props}
      className={cn(
        'group flex overflow-hidden p-2 [--duration:40s] [--gap:1rem] [gap:var(--gap)]',
        {
          'flex-row': !vertical,
          'flex-col': vertical,
        },
        className,
      )}
    >
      {[0, 1].map((trackIndex) => (
        <div
          key={trackIndex}
          className={trackClassName}
          aria-hidden={trackIndex > 0 ? true : undefined}
          style={{
            animationDelay:
              trackIndex === 0
                ? undefined
                : 'calc(var(--duration, 30s) * -0.5)',
          }}
        >
          {clones}
        </div>
      ))}
    </div>
  );
}
