import {NAVIGATION_CONFIG} from './constants';
import type {NavigationItem, OnItemClickHandler} from './types';
import {NavigationButton} from './NavigationButton';

interface DesktopSidebarProps {
  items: NavigationItem[];
  activeId: string | null;
  onItemClick: OnItemClickHandler;
  className?: string;
}

export function DesktopSidebar({
  items,
  activeId,
  onItemClick,
  className,
}: DesktopSidebarProps) {
  return (
    <nav
      className={`hidden lg:block ${className ?? ''}`}
      aria-label="Product navigation"
    >
      <div
        className="sticky"
        style={{top: NAVIGATION_CONFIG.desktop.sidebarOffset}}
      >
        <div
          className="
            w-55
            rounded-3xl
            border border-border/60
            bg-card/95
            backdrop-blur-sm
            p-5
            shadow-sm
            transition-colors duration-200
          "
        >
          <div className="mb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted-foreground">
              Menu
            </p>
          </div>

          <ul className="space-y-1.5">
            {items.map((item) => {
              return (
                <li key={item.id}>
                  <NavigationButton
                    label={item.label}
                    isActive={activeId === item.id}
                    onClick={() =>
                      onItemClick(
                        item.anchor,
                        item.id,
                        item.label,
                        'desktop_sidebar',
                      )
                    }
                    variant="desktop"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
