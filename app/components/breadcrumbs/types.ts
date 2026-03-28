export interface BreadcrumbData {
  label: string;
  href?: string;
  isCurrent?: boolean;
}

export interface BreadcrumbProps {
  className?: string;
  maxItems?: number;
}
