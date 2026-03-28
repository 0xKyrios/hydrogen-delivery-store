import {NavLink, useNavigate} from 'react-router';
import {Fragment, type FocusEvent, useState} from 'react';
import type {NavFeaturedArticleFragment} from 'storefrontapi.generated';
import {ChevronRight} from '~/components/icons/lucide';
import {Separator} from '~/components/ui/separator';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '~/components/ui/navigation-menu';
import {
  buildNavigationWithFeaturedHappenings,
  makeSubmenuId,
} from '~/lib/navigation';
import {cn} from '~/lib/utils';

interface DesktopNavigationProps {
  featuredHappenings: NavFeaturedArticleFragment[];
  isLightMode?: boolean;
}

export function DesktopNavigation({
  featuredHappenings,
  isLightMode = false,
}: DesktopNavigationProps) {
  const navigate = useNavigate();
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const navigationItems =
    buildNavigationWithFeaturedHappenings(featuredHappenings);

  function handleNestedBlur(event: FocusEvent<HTMLLIElement>) {
    const nextFocusTarget = event.relatedTarget as Node | null;

    if (!event.currentTarget.contains(nextFocusTarget)) {
      setActiveSubmenu(null);
    }
  }

  const renderDropdownLink = (
    item: {href?: string; label: string},
    lightMode: boolean,
  ): JSX.Element => (
    <NavigationMenuLink asChild>
      <NavLink
        to={item.href || '#'}
        prefetch="intent"
        className={cn(
          'block select-none rounded-md px-2.5 py-2 text-base font-medium leading-tight no-underline outline-none',
          lightMode
            ? 'text-white hover:bg-white/20 focus:bg-white/20'
            : 'text-foreground hover:bg-accent focus:bg-accent focus:text-accent-foreground',
        )}
      >
        <span>{item.label}</span>
      </NavLink>
    </NavigationMenuLink>
  );

  return (
    <div className="flex items-center gap-4 pl-4">
      <NavigationMenu viewport={false} className="max-w-max">
        <NavigationMenuList>
          {navigationItems.map((item, index) => {
            const {href, label, children} = item;
            const hasDropdown = Boolean(children?.length);

            // Light mode styles for transparent header
            const lightModeStyles = isLightMode
              ? 'text-white hover:bg-white/20 hover:text-white focus:bg-white/20 focus:text-white data-[state=open]:bg-white/20 data-[state=open]:text-white'
              : 'data-[state=open]:bg-accent data-[state=open]:text-accent-foreground';

            if (hasDropdown) {
              return (
                <NavigationMenuItem
                  key={item.label || item.href || `nav-item-${index}`}
                  className="relative"
                >
                  <NavigationMenuTrigger
                    className={lightModeStyles}
                    onClick={() => {
                      if (href) void navigate(href);
                    }}
                  >
                    {label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent
                    className={cn(
                      'absolute left-0 top-full mt-2 min-w-[16rem] rounded-xl border',
                      isLightMode
                        ? 'bg-black/80 border-white/20 shadow-none'
                        : 'bg-popover border-border shadow-lg',
                    )}
                  >
                    <ul className="flex flex-col gap-1 px-3 py-3">
                      {children!.map((child) => {
                        const childKey = child.href ?? child.label;
                        const submenuId = makeSubmenuId(childKey);
                        const hasNested = Boolean(child.children?.length);
                        const isOpen = hasNested && activeSubmenu === childKey;

                        return (
                          <Fragment key={childKey}>
                            {child.separatorAbove && (
                              <li className="px-2.5 py-1">
                                <Separator aria-hidden="true" />
                              </li>
                            )}
                            {hasNested ? (
                              <li
                                className="relative flex items-center gap-2 rounded-md"
                                onMouseEnter={() => setActiveSubmenu(childKey)}
                                onMouseLeave={() => setActiveSubmenu(null)}
                                onFocusCapture={() =>
                                  setActiveSubmenu(childKey)
                                }
                                onBlurCapture={handleNestedBlur}
                              >
                                <button
                                  type="button"
                                  className={cn(
                                    'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-base font-medium focus:outline-none',
                                    isLightMode
                                      ? 'text-white hover:bg-white/20 focus:bg-white/20'
                                      : 'text-foreground hover:bg-accent focus:bg-accent',
                                  )}
                                  onFocus={() => setActiveSubmenu(childKey)}
                                  aria-haspopup="true"
                                  aria-expanded={isOpen}
                                  aria-controls={submenuId}
                                >
                                  {child.label}
                                  <ChevronRight
                                    className={cn(
                                      'h-4 w-4',
                                      isLightMode
                                        ? 'text-white/70'
                                        : 'text-muted-foreground',
                                    )}
                                    aria-hidden="true"
                                  />
                                </button>

                                {isOpen && (
                                  <>
                                    <div
                                      className="absolute left-full top-0 h-full w-3"
                                      aria-hidden="true"
                                    />
                                    <div
                                      id={submenuId}
                                      role="menu"
                                      aria-label={`${child.label} submenu`}
                                      className={cn(
                                        'absolute left-full top-0 z-[60] ml-3 w-56 rounded-xl border',
                                        isLightMode
                                          ? 'bg-black/80 border-white/20 shadow-none'
                                          : 'bg-popover border-border shadow-lg',
                                      )}
                                    >
                                      <ul className="flex flex-col gap-1 px-3 py-3">
                                        {child.children!.map((grandchild) => (
                                          <li
                                            key={
                                              grandchild.href ??
                                              grandchild.label
                                            }
                                            role="none"
                                          >
                                            {renderDropdownLink(
                                              grandchild,
                                              isLightMode,
                                            )}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </>
                                )}
                              </li>
                            ) : (
                              <li className="rounded-md">
                                {renderDropdownLink(child, isLightMode)}
                              </li>
                            )}
                          </Fragment>
                        );
                      })}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              );
            }

            return (
              <NavigationMenuItem
                key={item.label || item.href || `nav-item-${index}`}
              >
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), lightModeStyles)}
                >
                  <NavLink
                    to={href || '#'}
                    end={href === '/'}
                    prefetch="intent"
                  >
                    {label}
                  </NavLink>
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
