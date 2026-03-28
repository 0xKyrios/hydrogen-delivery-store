import {useLocation} from 'react-router';
import type {BreadcrumbData} from '~/components/breadcrumbs';

const EXCLUDED_PATHS = new Set(['/', '/products', '/account']);
// Blog routes now integrated with standardized breadcrumb system
const EXCLUDED_PREFIXES: string[] = [];

export function useBreadcrumbs(): BreadcrumbData[] | null {
  const {pathname} = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  if (
    EXCLUDED_PATHS.has(normalizedPath) ||
    EXCLUDED_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix))
  ) {
    return null;
  }

  const pathSegments = normalizedPath.split('/').filter(Boolean);
  if (pathSegments.length === 0) {
    return null;
  }

  const decodedSegments = pathSegments.map(decodePathSegment);
  const breadcrumbs: BreadcrumbData[] = [{label: 'Home', href: '/'}];

  pathSegments.forEach((segment, index) => {
    const label = formatTitle(decodedSegments[index] ?? segment);
    const href = `/${pathSegments.slice(0, index + 1).join('/')}`;
    breadcrumbs.push({
      label,
      href,
      isCurrent: index === pathSegments.length - 1,
    });
  });

  return breadcrumbs;
}

function formatTitle(value: string): string {
  return value
    .replace(/-copy(-\d+)?$/i, '') // Strip "-copy", "-copy-1", etc. suffixes
    .replace(/[-_]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function decodePathSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}
