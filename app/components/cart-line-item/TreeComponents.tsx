import {useState} from 'react';
import {Link} from 'react-router';
import {Badge} from '~/components/ui/badge';
import {ChevronDown} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {AnimatePresence, motion} from 'motion/react';

/**
 * A reusable tree section component for grouped cart items.
 * Renders a section header with tree connectors and a list of children.
 * Uses border-left pattern for continuous vertical lines.
 */
export function TreeSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li className="relative list-none pl-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 w-full text-left focus:outline-none group py-1"
      >
        <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground/80 tracking-tight leading-none">
          <span className="uppercase">{title}</span>
          <span>({count})</span>
          <ChevronDown
            className={cn(
              'h-3 w-3 text-muted-foreground/50 transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
          />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{height: 0, opacity: 0}}
            animate={{height: 'auto', opacity: 1}}
            exit={{height: 0, opacity: 0}}
            transition={{duration: 0.2, ease: 'easeOut'}}
            className="overflow-hidden"
          >
            <ul className="m-0 mt-0.5 list-none pl-1">{children}</ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * Simple text-only tree line item for nested cart items.
 * Uses horizontal tick connector instead of L-shape for consistent alignment.
 */
export function TreeItem({
  title,
  variantTitle,
  quantity,
  price,
  href,
}: {
  title: string;
  variantTitle?: string;
  quantity: number;
  price?: React.ReactNode;
  href?: string;
}) {
  const showBadge = variantTitle && variantTitle !== 'Default Title';

  return (
    <li className="relative list-none grid grid-cols-[12px_1fr] gap-x-2 items-start py-0.5 text-xs">
      {/* L-connector */}
      <div className="relative h-full w-full" aria-hidden="true">
        <div className="absolute left-0 top-0 w-px bg-border/60 h-[9.5px]" />
        <div className="absolute left-0 top-[9.5px] w-full h-px bg-border/60" />
      </div>

      {/* Content */}
      <div className="flex items-start gap-2 min-w-0">
        <div className="flex-1 flex flex-col min-w-0">
          {href ? (
            <Link
              to={href}
              className="text-foreground/90 break-words leading-tight"
            >
              {title}
            </Link>
          ) : (
            <span className="text-foreground/90 break-words leading-tight">
              {title}
            </span>
          )}

          {showBadge && (
            <Badge
              variant="default"
              className="mt-0.5 w-fit text-[8px] px-1 py-0 font-normal"
            >
              {variantTitle}
            </Badge>
          )}
        </div>

        {/* Quantity */}
        <span className="tabular-nums text-muted-foreground shrink-0 leading-tight">
          {quantity}
        </span>

        {/* Price */}
        {price && (
          <span className="min-w-12 text-right shrink-0 leading-tight">
            {price}
          </span>
        )}
      </div>
    </li>
  );
}
