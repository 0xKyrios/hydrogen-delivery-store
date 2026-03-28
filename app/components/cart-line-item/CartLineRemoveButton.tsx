import {useCallback} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {type FetcherWithComponents} from 'react-router';
import {Button} from '~/components/ui/button';
import {X} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {useAnalytics} from '~/hooks/useAnalytics';
import {useFetcherTrackingWithErrors} from '~/hooks/useFetcherTracking';
import {
  useInlineSourceTracking,
  useCartFetcherEffects,
} from '~/hooks/useCartFetcherEffects';
import {toastCart} from '~/lib/toast-messages';
import {logger} from '~/lib/utils/logger.client';
import type {CartActionData, CartLine, TrackingSource} from './types';
import {INLINE_REMOVE_SOURCE_INPUT} from './types';
import {getRemoveKey} from './helpers';

/**
 * A button that removes a line item from the cart. It is disabled
 * when the line item is new, and the server hasn't yet responded
 * that it was successfully added to the cart.
 */
export function CartLineRemoveButton({
  lineIds,
  line,
  disabled,
  variant = 'overlay',
  children,
  className,
  isQuantityAction = false,
  onQuantityActionPointerDown,
}: {
  lineIds: string[];
  line: CartLine;
  disabled: boolean;
  variant?: 'overlay' | 'inline';
  children?: React.ReactNode;
  className?: string;
  isQuantityAction?: boolean;
  onQuantityActionPointerDown?: () => void;
}) {
  return (
    <CartForm
      fetcherKey={getRemoveKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds}}
    >
      {(fetcher: FetcherWithComponents<CartActionData>) => (
        <CartLineRemoveButtonContent
          fetcher={fetcher}
          line={line}
          disabled={disabled}
          variant={variant}
          className={className}
          isQuantityAction={isQuantityAction}
          onQuantityActionPointerDown={onQuantityActionPointerDown}
        >
          {children}
        </CartLineRemoveButtonContent>
      )}
    </CartForm>
  );
}

export function CartLineRemoveButtonContent({
  fetcher,
  line,
  disabled,
  variant,
  children,
  className,
  isQuantityAction = false,
  onQuantityActionPointerDown,
}: {
  fetcher: FetcherWithComponents<CartActionData>;
  line: CartLine;
  disabled: boolean;
  variant: 'overlay' | 'inline';
  children?: React.ReactNode;
  className?: string;
  isQuantityAction?: boolean;
  onQuantityActionPointerDown?: () => void;
}) {
  return (
    <CartLineRemoveFormContent fetcher={fetcher} line={line} variant={variant}>
      <Button
        type="submit"
        variant="ghost"
        size={variant === 'overlay' ? 'icon' : 'default'}
        disabled={disabled}
        aria-label="Remove item from cart"
        className={cn(
          'h-6 w-6 rounded-full p-0',
          variant === 'overlay'
            ? 'absolute -left-1 -top-1 cursor-pointer bg-black/80 text-white shadow-sm backdrop-blur-sm hover:bg-black hover:text-destructive z-10'
            : 'text-muted-foreground hover:text-foreground hover:bg-transparent',
          className,
        )}
        onPointerDownCapture={onQuantityActionPointerDown}
        data-cart-quantity-action={isQuantityAction ? 'true' : undefined}
      >
        {children ?? <X className="h-3 w-3" />}
      </Button>
    </CartLineRemoveFormContent>
  );
}

export function CartLineRemoveFormContent({
  fetcher,
  line,
  trackingSource = 'button',
  variant,
  children,
}: {
  fetcher: FetcherWithComponents<CartActionData>;
  line: CartLine;
  trackingSource?: TrackingSource;
  variant: 'overlay' | 'inline';
  children: React.ReactNode;
}) {
  const {trackCartLineRemoval} = useAnalytics();

  const isInlineSource = useInlineSourceTracking({
    fetcher,
    inlineSourceInputName: INLINE_REMOVE_SOURCE_INPUT,
  });

  const shouldTrack =
    trackingSource === 'inline' ? isInlineSource : !isInlineSource;

  // Consolidated fetcher effects (revalidation, warnings, logging)
  useCartFetcherEffects({
    fetcher,
    trackingSource,
    isInlineSource,
    lineId: line.id,
    variant,
  });

  const handleRemove = useCallback(() => {
    if (!shouldTrack) return;

    trackCartLineRemoval(line);
    toastCart.removeSuccess();
    logger.info('cart.remove.succeeded', {
      lineId: line.id,
    });
  }, [line, shouldTrack, trackCartLineRemoval]);

  const handleRemoveError = useCallback(() => {
    if (!shouldTrack) return;

    toastCart.removeError();
    logger.warn('cart.remove.failed', {
      lineId: line.id,
      errors: fetcher.data?.errors?.length ?? 0,
    });
  }, [fetcher.data?.errors, line.id, shouldTrack]);

  useFetcherTrackingWithErrors(fetcher, {
    onSuccess: handleRemove,
    onError: handleRemoveError,
    successOptions: {
      trackOnSuccess: true,
      trackOnSubmitting: false,
      preventDuplicates: true,
      trackingKey: `remove-${line.id}`,
    },
  });

  return <>{children}</>;
}
