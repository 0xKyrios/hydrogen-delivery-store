export interface NavigationItem {
  id: string;
  label: string;
  anchor: string;
  order: number;
}

export interface SectionVisibility {
  isIntersecting: boolean;
  intersectionRatio: number;
  top: number;
  height: number;
  midpoint: number;
}

export interface NavigationState {
  activeId: string | null;
  sections: Record<string, SectionVisibility>;
}

export interface UseNavigationScrollOptions {
  items: NavigationItem[];
}

export interface ProductNavigationProps {
  items: NavigationItem[];
  activeId: string | null;
  scrollToSection: (anchor: string) => void;
  desktopClassName?: string;
}

export interface OnItemClickHandler {
  (
    anchor: string,
    itemId: string,
    itemLabel: string,
    navigationType: 'desktop_sidebar' | 'mobile_chips',
  ): void;
}
