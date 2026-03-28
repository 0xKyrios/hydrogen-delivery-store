import {Sheet, SheetContent} from '~/components/ui/sheet';
import {Separator} from '~/components/ui/separator';
import {NavLink, useLocation} from 'react-router';
import {useState, type ReactNode} from 'react';
import type {NavFeaturedArticleFragment} from 'storefrontapi.generated';
import {ChevronDown, ChevronRight} from '~/components/icons/lucide';
import {
  buildNavigationWithFeaturedHappenings,
  makeSubmenuId,
  type NavigationItem,
} from '~/lib/navigation';
import {useSwipeToClose} from '~/hooks/useSwipeToClose';
import {cn} from '~/lib/utils';

interface MobileNavigationProps {
  featuredHappenings: NavFeaturedArticleFragment[];
  isOpen: boolean;
  onClose: () => void;
}

const BASE_BUTTON_CLASSES =
  'px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary';

export function MobileNavigation({
  featuredHappenings,
  isOpen,
  onClose,
}: MobileNavigationProps) {
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {},
  );
  const navigationItems =
    buildNavigationWithFeaturedHappenings(featuredHappenings);
  const swipeHandlers = useSwipeToClose({
    onClose,
    threshold: 50,
    enabled: isOpen,
    direction: 'left',
  });
  const location = useLocation();

  function toggleItem(key: string) {
    setExpandedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function renderNavItems(
    items: NavigationItem[],
    parentExpanded = true,
    depth = 0,
  ): ReactNode {
    return items.map((item) => {
      const key = item.href ?? item.label;
      const submenuId = makeSubmenuId(key);
      const hasChildren = Boolean(item.children?.length);
      const isExpanded = Boolean(expandedItems[key]);
      const isNested = depth > 0;
      const textSize = isNested ? 'text-sm' : 'text-base';

      if (hasChildren) {
        const isParentActive = item.href
          ? location.pathname === item.href
          : false;

        return (
          <li key={key}>
            {item.href ? (
              <div
                className={cn(
                  'flex w-full items-center justify-between rounded-md transition-colors',
                  isParentActive
                    ? 'bg-muted text-foreground'
                    : 'text-foreground',
                )}
              >
                <NavLink
                  to={item.href}
                  prefetch="intent"
                  onClick={onClose}
                  className={({isActive}) =>
                    cn(
                      'flex-1 rounded-md font-medium',
                      BASE_BUTTON_CLASSES,
                      textSize,
                      isActive && 'text-foreground',
                    )
                  }
                >
                  {item.label}
                </NavLink>
                <button
                  type="button"
                  onClick={() => toggleItem(key)}
                  className={cn(
                    BASE_BUTTON_CLASSES,
                    'rounded-md transition-colors',
                  )}
                  aria-expanded={isExpanded}
                  aria-controls={submenuId}
                >
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform duration-200',
                      isExpanded && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => toggleItem(key)}
                className={cn(
                  'flex w-full items-center justify-between rounded-md transition-colors font-medium',
                  BASE_BUTTON_CLASSES,
                  textSize,
                  isParentActive
                    ? 'bg-muted text-foreground'
                    : 'text-foreground',
                )}
                aria-expanded={isExpanded}
                aria-controls={submenuId}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isExpanded && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
            )}
            <div
              id={submenuId}
              hidden={!isExpanded}
              aria-hidden={!isExpanded}
              className={cn(
                'overflow-hidden transition-[max-height] duration-200',
                isExpanded ? 'max-h-96' : 'max-h-0 pointer-events-none',
              )}
            >
              <ul
                className={cn(
                  'space-y-1 pb-1.5 pt-1 border-l',
                  isNested ? 'pl-3 border-border/60' : 'pl-2 border-border/40',
                )}
              >
                {renderNavItems(
                  item.children!,
                  parentExpanded && isExpanded,
                  depth + 1,
                )}
              </ul>
            </div>
          </li>
        );
      }

      return (
        <li key={key}>
          {item.separatorAbove && (
            <div className="px-2.5 py-2" aria-hidden="true">
              <Separator />
            </div>
          )}
          <NavLink
            to={item.href || '#'}
            end={item.href === '/'}
            prefetch="intent"
            tabIndex={parentExpanded ? undefined : -1}
            aria-hidden={parentExpanded ? undefined : true}
            className={({isActive}) => {
              const isHashLink = Boolean(item.href?.includes('#'));
              const linkActive = isHashLink ? false : isActive;
              return cn(
                'flex items-center justify-between rounded-md font-medium transition-colors',
                BASE_BUTTON_CLASSES,
                textSize,
                linkActive
                  ? 'text-foreground bg-muted'
                  : 'text-foreground hover:text-foreground',
              );
            }}
            onClick={onClose}
          >
            <span>{item.label}</span>
            {!isNested && (
              <ChevronRight
                className="h-4 w-4 text-foreground/60"
                aria-hidden="true"
              />
            )}
          </NavLink>
        </li>
      );
    });
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="left"
        className="h-full w-64 bg-card text-foreground border-r border-border shadow-xl md:hidden"
        {...swipeHandlers}
      >
        <div className="flex h-full flex-col">
          <nav
            className="flex-1 overflow-y-auto px-1 pb-4 pt-2.5 font-sans"
            aria-label="Mobile navigation"
          >
            <ul className="space-y-1.5">{renderNavItems(navigationItems)}</ul>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
