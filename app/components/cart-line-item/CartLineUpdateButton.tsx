import {useCallback, cloneElement, isValidElement} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {type FetcherWithComponents} from 'react-router';
import {useAnalytics} from '~/hooks/useAnalytics';
import {useFetcherTrackingWithErrors} from '~/hooks/useFetcherTracking';
import {
  useInlineSourceTracking,
  useCartFetcherEffects,
} from '~/hooks/useCartFetcherEffects';
import {toastCart} from '~/lib/toast-messages';
import {logger} from '~/lib/utils/logger.client';
import type {
  CartActionData,
  CartLine,
  TrackingSource,
  QuantityDeltaRef,
  OptimisticCartLineUpdateInput,
} from './types';
import {INLINE_UPDATE_SOURCE_INPUT} from './types';
import {getUpdateKey, resolveQuantityDelta} from './helpers';

export function CartLineUpdateButton({
  children,
  lines,
  line,
  quantityDelta,
}: {
  children: React.ReactNode;
  lines: OptimisticCartLineUpdateInput[];
  line: CartLine;
  quantityDelta: number;
}) {
  const lineIds = lines.map((l) => l.id);

  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesUpdate}
      inputs={{lines}}
    >
      {(fetcher: FetcherWithComponents<CartActionData>) => (
        <CartLineUpdateButtonContent
          fetcher={fetcher}
          line={line}
          quantityDelta={quantityDelta}
        >
          {children}
        </CartLineUpdateButtonContent>
      )}
    </CartForm>
  );
}

export function CartLineUpdateButtonContent({
  children,
  fetcher,
  line,
  quantityDelta,
  trackingSource = 'button',
}: {
  children: React.ReactNode;
  fetcher: FetcherWithComponents<CartActionData>;
  line: CartLine;
  quantityDelta: number | QuantityDeltaRef;
  trackingSource?: TrackingSource;
}) {
  const {trackCartLineQuantityDelta} = useAnalytics();
  const cartData = fetcher.data?.cart;
  const isSubmitting = fetcher.state !== 'idle';

  const isInlineSource = useInlineSourceTracking({
    fetcher,
    inlineSourceInputName: INLINE_UPDATE_SOURCE_INPUT,
  });

  const shouldTrack =
    trackingSource === 'inline' ? isInlineSource : !isInlineSource;

  const getQuantityDelta = useCallback(
    () => resolveQuantityDelta(quantityDelta),
    [quantityDelta],
  );

  // Consolidated fetcher effects (revalidation, warnings, logging)
  useCartFetcherEffects({
    fetcher,
    trackingSource,
    isInlineSource,
    lineId: line.id,
    getQuantityDelta,
  });

  const handleQuantityChange = useCallback(() => {
    if (!shouldTrack) return;

    const updatedLine = cartData?.lines?.nodes
      ?.filter(Boolean)
      .find((cartLine) => cartLine?.id === line.id);
    const lineForTracking = (updatedLine ?? line) as CartLine;
    const resolvedQuantityDelta = getQuantityDelta();

    trackCartLineQuantityDelta(lineForTracking, resolvedQuantityDelta);
    logger.info('cart.update.succeeded', {
      lineId: line.id,
      quantityDelta: resolvedQuantityDelta,
    });
  }, [
    cartData,
    getQuantityDelta,
    line,
    trackCartLineQuantityDelta,
    shouldTrack,
  ]);

  const handleQuantityError = useCallback(() => {
    if (!shouldTrack) return;

    const resolvedQuantityDelta = getQuantityDelta();

    toastCart.updateError();
    logger.warn('cart.update.failed', {
      lineId: line.id,
      quantityDelta: resolvedQuantityDelta,
      errors: fetcher.data?.errors?.length ?? 0,
    });
  }, [fetcher.data?.errors, getQuantityDelta, line.id, shouldTrack]);

  useFetcherTrackingWithErrors(fetcher, {
    onSuccess: handleQuantityChange,
    onError: handleQuantityError,
  });

  if (isValidElement(children)) {
    return cloneElement(children, {
      disabled: children.props.disabled || isSubmitting,
    });
  }

  return <>{children}</>;
}
