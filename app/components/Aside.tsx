import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {Sheet, SheetContent, SheetHeader, SheetTitle} from './ui/sheet';
import {useSwipeToClose} from '~/hooks/useSwipeToClose';

type AsideType = 'cart' | 'mobile' | 'closed';
type AsideContextValue = {
  type: AsideType;
  open: (mode: AsideType) => void;
  close: () => void;
};

/**
 * A side bar component with Overlay using shadcn Sheet
 * @example
 * ```jsx
 * <Aside type="cart" heading="CART">
 *  <CartMain />
 * </Aside>
 * ```
 */
export function Aside({
  children,
  heading,
  type,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;

  const swipeHandlers = useSwipeToClose({
    onClose: close,
    threshold: 50,
    enabled: expanded && type === 'cart',
    direction: 'right',
  });

  useEffect(() => {
    const abortController = new AbortController();

    if (expanded) {
      document.addEventListener(
        'keydown',
        function handler(event: KeyboardEvent) {
          if (event.key === 'Escape') {
            close();
          }
        },
        {signal: abortController.signal},
      );
    }
    return () => abortController.abort();
  }, [close, expanded]);

  return (
    <Sheet open={expanded} onOpenChange={(open) => !open && close()}>
      <SheetContent
        side="right"
        className="w-[var(--aside-width-mobile)] md:w-[var(--aside-width-desktop)] bg-background border-none shadow-[0_0_50px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden p-0"
        onTouchStart={type === 'cart' ? swipeHandlers.onTouchStart : undefined}
        onTouchMove={type === 'cart' ? swipeHandlers.onTouchMove : undefined}
        onTouchEnd={type === 'cart' ? swipeHandlers.onTouchEnd : undefined}
      >
        <SheetHeader className="py-3 sm:py-0 sm:h-[56px] flex items-center justify-between px-4 sm:px-6 flex-shrink-0 bg-[var(--color-background)] border-b-2 border-[var(--color-accent)]/20">
          <SheetTitle className="m-0 text-lg font-semibold uppercase tracking-[0.05em] text-black leading-none sm:flex sm:h-full sm:items-center">
            {heading}
          </SheetTitle>
        </SheetHeader>
        <main className="flex-1 overflow-hidden pt-0">{children}</main>
      </SheetContent>
    </Sheet>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');

  return (
    <AsideContext.Provider
      value={{
        type,
        open: (nextType) =>
          setType((current) => {
            if (nextType === 'closed') {
              return 'closed';
            }
            return current === nextType ? 'closed' : nextType;
          }),
        close: () => setType('closed'),
      }}
    >
      {children}
    </AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}
