import type {NavigationItem, OnItemClickHandler} from './types';
import {NavigationButton} from './NavigationButton';

interface MobileChipsProps {
  items: NavigationItem[];
  activeId: string | null;
  onItemClick: OnItemClickHandler;
  className?: string;
}

export function MobileChips({
  items,
  activeId,
  onItemClick,
  className,
}: MobileChipsProps) {
  return (
    <nav
      className={`rounded-full border border-border/60 bg-card/90 shadow-sm backdrop-blur-sm ${className ?? ''}`}
      aria-label="Product categories"
    >
      <div className="flex items-center justify-between gap-1 px-1.5 py-1">
        {items.map((item) => (
          <NavigationButton
            key={item.id}
            label={item.label}
            isActive={activeId === item.id}
            onClick={() =>
              onItemClick(item.anchor, item.id, item.label, 'mobile_chips')
            }
            variant="mobile"
          />
        ))}
      </div>
    </nav>
  );
}
