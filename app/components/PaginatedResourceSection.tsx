import {Pagination} from '@shopify/hydrogen';
import type {ReactNode} from 'react';
import {cn} from '~/lib/utils';

interface PaginatedResourceSectionProps<NodesType> {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: (props: {node: NodesType; index: number}) => ReactNode;
  resourcesClassName?: string;
}

/**
 * Encapsulates pagination UI with previous/next navigation.
 */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  resourcesClassName,
}: PaginatedResourceSectionProps<NodesType>) {
  const paginationLinkClassName =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground min-h-[44px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => {
        const resourcesMarkup = nodes.map((node, index) =>
          children({node, index}),
        );

        return (
          <div className="flex flex-col gap-4">
            <PreviousLink
              className={cn(paginationLinkClassName, 'self-center')}
            >
              {isLoading ? 'Loading…' : 'Load previous'}
            </PreviousLink>
            {resourcesClassName ? (
              <div className={resourcesClassName}>{resourcesMarkup}</div>
            ) : (
              resourcesMarkup
            )}
            <NextLink className={cn(paginationLinkClassName, 'self-center')}>
              {isLoading ? 'Loading…' : 'Load more'}
            </NextLink>
          </div>
        );
      }}
    </Pagination>
  );
}
