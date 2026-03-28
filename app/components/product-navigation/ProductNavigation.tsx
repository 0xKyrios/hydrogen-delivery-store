import {DesktopSidebar} from './DesktopSidebar';
import {useProductNavigationAnalytics} from './ProductNavigationAnalytics';
import type {ProductNavigationProps} from './types';

export function ProductNavigation({
  items,
  activeId,
  scrollToSection,
  desktopClassName,
}: ProductNavigationProps) {
  const {trackNavigationClick} = useProductNavigationAnalytics();

  const handleItemClick = (
    anchor: string,
    itemId: string,
    itemLabel: string,
    navigationType: 'desktop_sidebar' | 'mobile_chips',
  ) => {
    trackNavigationClick(itemId, itemLabel, navigationType);
    scrollToSection(anchor);
  };

  return (
    <DesktopSidebar
      items={items}
      activeId={activeId}
      onItemClick={handleItemClick}
      className={desktopClassName}
    />
  );
}
