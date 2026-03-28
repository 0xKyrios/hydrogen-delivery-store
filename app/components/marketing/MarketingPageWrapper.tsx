import type {ReactNode} from 'react';
import {cn} from '~/lib/utils';

interface MarketingPageWrapperProps {
  children: ReactNode;
  className?: string;
}

export function MarketingPageWrapper({children, className}: MarketingPageWrapperProps) {
  return (
    <div className={cn('min-h-screen bg-background', className)}>
      {children}
    </div>
  );
}