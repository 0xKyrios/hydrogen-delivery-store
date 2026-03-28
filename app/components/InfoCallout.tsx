import {Info} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';

interface InfoCalloutProps {
  content: string;
  className?: string;
}

export function InfoCallout({content, className}: InfoCalloutProps) {
  if (!content) {
    return null;
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 shadow-sm sm:px-4',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Info className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div
          className="text-pretty text-sm leading-relaxed text-amber-900"
          dangerouslySetInnerHTML={{__html: content}}
        />
      </div>
    </div>
  );
}
