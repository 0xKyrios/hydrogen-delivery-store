import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {useMemo, useRef, useEffect} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {type FetcherWithComponents, useFetcher} from 'react-router';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {Input} from '../ui/input';
import {Button} from '../ui/button';
import {Badge} from '../ui/badge';
import {
  X,
  Loader2,
  ChevronUp,
  ChevronDown,
  Tag,
  Gift,
} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {logger} from '~/lib/utils/logger.client';
import type {CartActionData} from './types';

const DISCOUNT_BADGE_CLASSNAME = cn(
  'flex items-center gap-1 px-2 py-0.5 h-5 text-[10px] font-normal',
  'text-green-700 whitespace-nowrap bg-green-50/50 hover:bg-green-100/50',
  'border border-green-200/50 rounded-sm tracking-normal max-w-full',
  'justify-end min-w-0',
);

function CartDiscountOrGiftCard({
  discountCodes,
  discountAmount,
  appliedGiftCards,
  isMobile,
  isInputOpen,
  onInputToggle,
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
  discountAmount: MoneyV2 | null;
  appliedGiftCards?: CartApiQueryFragment['appliedGiftCards'];
  isMobile: boolean;
  isInputOpen: boolean;
  onInputToggle: () => void;
}) {
  const appliedCodes = useMemo(
    () => discountCodes?.filter((discount) => discount.applicable) ?? [],
    [discountCodes],
  );

  const totalGiftCardAmount = useMemo(
    () =>
      appliedGiftCards?.reduce(
        (sum, card) => sum + parseFloat(card.amountUsed.amount),
        0,
      ) ?? 0,
    [appliedGiftCards],
  );

  const hasMonetaryDiscount =
    discountAmount && parseFloat(discountAmount.amount) > 0;
  const hasAppliedCards = (appliedGiftCards?.length ?? 0) > 0;

  const totalSavings =
    (hasMonetaryDiscount ? parseFloat(discountAmount!.amount) : 0) +
    totalGiftCardAmount;

  return (
    <div>
      <button
        type="button"
        onClick={onInputToggle}
        className={cn(
          'flex items-center justify-between w-full text-left transition-colors group',
          'hover:bg-muted/30 py-0 rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        )}
        aria-expanded={isInputOpen}
      >
        <span className="flex items-center gap-0.5">
          <span
            className={cn(
              'text-muted-foreground',
              isMobile ? 'text-sm' : 'text-lg',
            )}
          >
            Discount / Gift Card
          </span>
          {isInputOpen ? (
            <ChevronUp className="h-3 w-3 text-muted-foreground group-hover:text-foreground" />
          ) : (
            <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:text-foreground" />
          )}
        </span>
        {totalSavings > 0 && (
          <span
            className={cn(
              'text-success font-medium',
              isMobile ? 'text-sm' : 'text-lg',
            )}
          >
            -
            <MoneyDisplay
              data={{
                amount: totalSavings.toFixed(2),
                currencyCode:
                  discountAmount?.currencyCode ??
                  appliedGiftCards?.[0]?.amountUsed.currencyCode ??
                  'SGD',
              }}
            />
          </span>
        )}
      </button>

      <CodeInputForm isOpen={isInputOpen} isMobile={isMobile} />

      {(appliedCodes.length > 0 || hasAppliedCards) && (
        <div className="flex flex-wrap gap-1.5 pt-1 pl-0.5">
          {appliedCodes.map((discount) => (
            <DiscountBadge
              key={discount.code}
              code={discount.code}
              appliedCodes={appliedCodes}
            />
          ))}
          {appliedGiftCards?.map((giftCard) => (
            <GiftCardBadge key={giftCard.id} giftCard={giftCard} />
          ))}
        </div>
      )}
    </div>
  );
}

function CodeInputForm({
  isOpen,
  isMobile,
}: {
  isOpen: boolean;
  isMobile: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fetcher = useFetcher<CartActionData>();
  const isLoading = fetcher.state !== 'idle';
  const serverError = fetcher.data?.codeError ?? null;
  const wasSubmitting = useRef(false);

  useEffect(() => {
    if (fetcher.state === 'submitting') {
      wasSubmitting.current = true;
    }
    if (
      fetcher.state === 'idle' &&
      wasSubmitting.current &&
      !serverError &&
      inputRef.current
    ) {
      inputRef.current.value = '';
      wasSubmitting.current = false;
    }
    if (fetcher.state === 'idle' && wasSubmitting.current && serverError) {
      logger.warn('cart.code.apply.failed', {error: serverError});
    }
  }, [fetcher.state, serverError]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get('code');
    if (typeof code === 'string' && code.trim()) {
      logger.info('cart.code.apply.attempted');
      const submitData = new FormData();
      submitData.append('action', 'apply_discount_or_giftcard');
      submitData.append('code', code.trim());
      void fetcher.submit(submitData, {method: 'POST', action: '/cart'});
    }
  };

  return (
    <div className={cn(isOpen ? 'block' : 'hidden')}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2">
          <Input
            ref={inputRef}
            type="text"
            name="code"
            placeholder="Discount code or gift card"
            className={cn(
              'flex-1 placeholder:text-muted-foreground/50',
              isMobile && 'h-9 text-sm',
            )}
            disabled={isLoading}
          />
          <Button
            type="submit"
            disabled={isLoading}
            className={cn('min-w-[60px]', isMobile ? 'h-9 px-3' : 'h-10')}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
          </Button>
        </div>
        {serverError && (
          <p className="text-destructive text-xs leading-tight mt-1.5">
            {serverError}
          </p>
        )}
      </form>
    </div>
  );
}

function DiscountBadge({
  code,
  appliedCodes,
}: {
  code: string;
  appliedCodes: Array<{code: string; applicable: boolean}>;
}) {
  const remainingCodes = appliedCodes
    .filter((discount) => discount.code !== code)
    .map((discount) => discount.code);

  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{discountCodes: remainingCodes}}
    >
      {(fetcher: FetcherWithComponents<CartActionData>) => {
        const isLoading = fetcher.state !== 'idle';
        return (
          <Badge variant="outline" className={DISCOUNT_BADGE_CLASSNAME}>
            <Tag className="h-3 w-3 shrink-0 text-green-700/70" />
            <span className="truncate min-w-0 max-w-[80px]">{code}</span>
            <button
              type="submit"
              disabled={isLoading}
              onClick={() => logger.info('cart.discount.remove.attempted')}
              className={cn(
                'ml-0.5 rounded-full p-0.5 hover:bg-background/80 transition-colors',
                'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring shrink-0',
                isLoading && 'opacity-50',
              )}
              aria-label={`Remove discount ${code}`}
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <X className="h-3 w-3 opacity-60 hover:opacity-100" />
              )}
            </button>
          </Badge>
        );
      }}
    </CartForm>
  );
}

function GiftCardBadge({
  giftCard,
}: {
  giftCard: CartApiQueryFragment['appliedGiftCards'][number];
}) {
  const fetcher = useFetcher<CartActionData>();
  const isLoading = fetcher.state !== 'idle';

  const handleRemove = () => {
    const formData = new FormData();
    formData.append('action', 'remove_gift_card');
    formData.append('giftCardId', giftCard.id);
    logger.info('cart.gift_card.remove.attempted');
    void fetcher.submit(formData, {method: 'POST', action: '/cart'});
  };

  return (
    <Badge variant="outline" className={DISCOUNT_BADGE_CLASSNAME}>
      <Gift className="h-3 w-3 shrink-0 text-green-700/70" />
      <span className="truncate min-w-0 max-w-[80px]">
        •••• {giftCard.lastCharacters}
      </span>
      <button
        type="button"
        onClick={handleRemove}
        disabled={isLoading}
        className={cn(
          'ml-0.5 rounded-full p-0.5 hover:bg-background/80 transition-colors',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring shrink-0',
          isLoading && 'opacity-50',
        )}
        aria-label={`Remove gift card ending in ${giftCard.lastCharacters}`}
      >
        {isLoading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <X className="h-3 w-3 opacity-60 hover:opacity-100" />
        )}
      </button>
    </Badge>
  );
}

export {CartDiscountOrGiftCard};
