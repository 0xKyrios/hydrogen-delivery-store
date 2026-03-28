import {cn} from '~/lib/utils';

export function SummaryRow({
  label,
  value,
  isMobile,
  valueClassName,
}: {
  label: string;
  value: React.ReactNode;
  isMobile: boolean;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={cn(
          'text-muted-foreground',
          isMobile ? 'text-sm' : 'text-lg',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          isMobile ? 'text-sm' : 'text-xl',
          valueClassName || 'font-semibold',
        )}
      >
        {value}
      </span>
    </div>
  );
}
