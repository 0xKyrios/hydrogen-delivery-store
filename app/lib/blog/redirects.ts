/**
 * Build a redirect URL for legacy blog paths while preserving locale prefixes
 * and query parameters.
 *
 * @param request - The original request
 * @param targetSegments - The path segments to redirect to
 * @param legacySegment - The legacy segment name to skip (default: 'blogs')
 */
export function buildLegacyBlogsRedirectLocation({
  request,
  targetSegments,
  legacySegment = 'blogs',
}: {
  request: Request;
  targetSegments: string[];
  legacySegment?: string;
}): string {
  const url = new URL(request.url);
  const pathSegments = url.pathname.split('/').filter(Boolean);
  const legacyIndex = pathSegments.indexOf(legacySegment);
  const leadingSegments =
    legacyIndex >= 0 ? pathSegments.slice(0, legacyIndex) : [];

  const pathname = `/${[...leadingSegments, ...targetSegments].join('/')}`;

  return `${pathname}${url.search}`;
}
