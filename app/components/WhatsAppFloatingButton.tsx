'use client';

import {WhatsAppIcon} from '~/components/ui/WhatsAppIcon';
import {cn} from '~/lib/utils';
import {SHOP_INFO} from '~/lib/constants/shop';
import {useScrollVisibility} from '~/hooks/useScrollVisibility';

const PREFILLED_MESSAGE = encodeURIComponent(
  'Hi, I wanted to find out more about your products!',
);
const WHATSAPP_LINK = SHOP_INFO.whatsappUrl
  ? `${SHOP_INFO.whatsappUrl}?text=${PREFILLED_MESSAGE}`
  : '';

interface WhatsAppFloatingButtonProps {
  isHomepage?: boolean;
  hasBottomBar?: boolean;
}

export function WhatsAppFloatingButton({
  isHomepage = false,
  hasBottomBar = false,
}: WhatsAppFloatingButtonProps) {
  const isVisible = useScrollVisibility({requireScroll: isHomepage});

  if (!WHATSAPP_LINK) {
    return null;
  }

  const isStickyCTAVisible = isHomepage && isVisible;

  const bottomClass = cn(
    'bottom-6',
    isStickyCTAVisible && 'bottom-18',
    hasBottomBar && !isStickyCTAVisible && 'bottom-14',
  );

  return (
    <a
      href={WHATSAPP_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={cn(
        'fixed right-4 z-60 md:bottom-8 md:right-8',
        bottomClass,
        'flex h-12 w-12 items-center justify-center md:h-14 md:w-14',
        'rounded-full bg-[#25D366] text-white',
        'shadow-xl ring-1 ring-black/5',
        'transition-all duration-300',
        'hover:scale-110 hover:bg-[#128C7E] hover:shadow-2xl',
        isVisible ? 'translate-y-0' : 'pointer-events-none translate-y-32',
      )}
    >
      <WhatsAppIcon size={24} className="md:h-7 md:w-7" />
    </a>
  );
}
