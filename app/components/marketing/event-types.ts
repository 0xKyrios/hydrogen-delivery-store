/**
 * Type definitions for event template system
 * Used by EventPageTemplate and related components
 */

export interface EventImage {
  src: string;
  alt: string;
}

export interface EventCTA {
  text: string;
  href: string;
}

export type EventStatus = 'past' | 'upcoming' | 'active';

export interface HeroData {
  badge: string;
  title: string;
  description: string;
  date: string;
  image?: EventImage;
  cta?: EventCTA;
}

export interface ContentData {
  title: string;
  content: string | React.ReactNode;
  image?: EventImage;
  imagePosition?: 'left' | 'right';
}

export interface MenuItemData {
  name: string;
  description: string;
  price?: string;
  image?: EventImage;
}

export interface MenuData {
  title: string;
  items: MenuItemData[];
}

export interface TransportOption {
  mode: string;
  details: string;
}

export interface LocationData {
  address: string;
  transportOptions: TransportOption[];
  mapImage?: EventImage;
  cta?: EventCTA;
}

export interface EventData {
  hero: HeroData;
  details?: ContentData[];
  menu?: MenuData;
  location?: LocationData;
  status?: EventStatus;
}

export interface EventPageTemplateProps {
  data: EventData;
  renderHero?: (data: HeroData) => React.ReactNode;
  renderDetails?: (data: ContentData[]) => React.ReactNode;
  renderMenu?: (data: MenuData) => React.ReactNode;
  renderLocation?: (data: LocationData) => React.ReactNode;
}
