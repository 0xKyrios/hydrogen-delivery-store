import {useBreadcrumbs} from '~/hooks/useBreadcrumbs';
import {cn} from '~/lib/utils';
import {BreadcrumbItem} from './BreadcrumbItem';
import {BreadcrumbSeparator} from './BreadcrumbSeparator';
import type {BreadcrumbProps} from './types';

export function Breadcrumbs({className, maxItems = 4}: BreadcrumbProps) {
  const breadcrumbs = useBreadcrumbs();

  if (!breadcrumbs || breadcrumbs.length <= 1) {
    return null;
  }

  let displayBreadcrumbs = breadcrumbs;
  if (breadcrumbs.length > maxItems) {
    displayBreadcrumbs = [
      breadcrumbs[0],
      {
        label: '...',
        isCurrent: false,
      },
      ...breadcrumbs.slice(-2),
    ];
  }

  return (
    <nav
      aria-label="breadcrumbs"
      className={cn('py-4 sm:py-6 px-4 sm:px-6', className)}
    >
      <ol className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {displayBreadcrumbs.map((item, index) => (
          <li
            key={item.href || item.label || `breadcrumb-${index}`}
            className="flex items-center"
          >
            <BreadcrumbItem
              label={item.label}
              href={item.href}
              isCurrent={item.isCurrent}
              size="md"
            />
            {index < displayBreadcrumbs.length - 1 && (
              <BreadcrumbSeparator size="md" className="ml-1.5 sm:ml-2" />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
