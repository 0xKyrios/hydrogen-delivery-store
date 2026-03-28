'use client';

import {Link} from 'react-router';

import {Button} from './button';
import {cn} from '~/lib/utils';
import {useScrollVisibility} from '~/hooks/useScrollVisibility';

export function StickyCTA(): React.ReactNode {
  const isVisible = useScrollVisibility({requireScroll: true});

  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 md:hidden',
        'border-t border-border/70 bg-card/95 text-foreground shadow-lg backdrop-blur',
        'transition-transform duration-300',
        isVisible ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      <div className="flex items-center justify-between p-3">
        <span className="text-sm font-semibold">Ready to order?</span>
        <Button asChild size="sm">
          <Link to="/products">Start Order</Link>
        </Button>
      </div>
    </div>
  );
}
