import {
  memo,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ChangeEvent,
  type FocusEvent,
} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {useFetcher} from 'react-router';
import {Button} from '~/components/ui/button';
import {Minus, Plus, Trash2} from '~/components/icons/lucide';
import {cn} from '~/lib/utils';
import {QuantityControls} from '~/components/quantity/QuantityControls';
import {QUANTITY_BUTTON_CLASSNAME} from '~/components/quantity/quantityStyles';
import {useInlineSourceTracking} from '~/hooks/useCartFetcherEffects';
import {isAnyAddonLine} from '~/lib/cart-groups';
import type {
  CartActionData,
  CartLine,
  BlurCommitRef,
  OptimisticCartLineUpdateInput,
} from './types';
import {
  CART_QUANTITY_MAX,
  QUANTITY_ACTION_ATTRIBUTE,
  INLINE_UPDATE_SOURCE_INPUT,
  INLINE_REMOVE_SOURCE_INPUT,
} from './types';
import {
  getUpdateKey,
  getRemoveKey,
  getIconSize,
  getButtonSize,
  getSelectedVariantForOptimistic,
} from './helpers';
import {
  CartLineRemoveButton,
  CartLineRemoveFormContent,
} from './CartLineRemoveButton';
import {
  CartLineUpdateButton,
  CartLineUpdateButtonContent,
} from './CartLineUpdateButton';

interface CartQuantityInputProps {
  value: number;
  maxValue?: number;
  className?: string;
  disabled?: boolean;
  resetOnError?: boolean;
  skipBlurCommitRef: BlurCommitRef;
  onCommit: (newValue: number) => void;
  onRemove: () => void;
}

function CartQuantityInput({
  value,
  maxValue = CART_QUANTITY_MAX,
  className,
  disabled,
  resetOnError = false,
  skipBlurCommitRef,
  onCommit,
  onRemove,
}: CartQuantityInputProps) {
  const [inputValue, setInputValue] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);
  const isCommitting = useRef(false);

  useEffect(() => {
    if (resetOnError || !isCommitting.current) {
      setInputValue(String(value));
    }
  }, [resetOnError, value]);

  const commitValue = useCallback(
    (rawValue: string) => {
      const trimmed = rawValue.trim();
      if (trimmed === '' || !/^\d+$/.test(trimmed)) {
        setInputValue(String(value));
        return;
      }

      const numValue = parseInt(trimmed, 10);

      if (numValue === 0) {
        setInputValue(String(value));
        onRemove();
        return;
      }

      const clampedValue = Math.min(Math.max(1, numValue), maxValue);
      isCommitting.current = true;
      setInputValue(String(clampedValue));

      if (clampedValue !== value) {
        onCommit(clampedValue);
      }

      requestAnimationFrame(() => {
        isCommitting.current = false;
      });
    },
    [value, maxValue, onCommit, onRemove],
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (newValue === '' || /^\d*$/.test(newValue)) {
      setInputValue(newValue);
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (
      skipBlurCommitRef.current ||
      (e.relatedTarget instanceof HTMLElement &&
        e.relatedTarget.closest(`[${QUANTITY_ACTION_ATTRIBUTE}]`))
    ) {
      skipBlurCommitRef.current = false;
      setInputValue(String(value));
      return;
    }

    commitValue(inputValue);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.blur();
    }
  };

  const width = Math.max(2, inputValue.length) + 0.5;

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={inputValue}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      aria-label={`Quantity: ${value}`}
      className={cn(
        'm-0 block h-8 shrink-0 appearance-none py-0 text-center font-medium leading-8 tabular-nums bg-transparent border-0 outline-none focus:ring-0 focus:outline-none text-inherit',
        className,
      )}
      style={{width: `${width}ch`, minWidth: '2.5rem'}}
    />
  );
}

interface CartEditableQuantityInputProps {
  line: CartLine;
  quantity: number;
  maxValue?: number;
  className?: string;
  disabled?: boolean;
  groupLineIds?: string[];
  skipBlurCommitRef: BlurCommitRef;
  getUpdatePayload: (newQuantity: number) => {
    lines: OptimisticCartLineUpdateInput[];
    lineDelta: number;
  };
}

function CartEditableQuantityInput({
  line,
  quantity,
  maxValue = CART_QUANTITY_MAX,
  className,
  disabled,
  groupLineIds,
  skipBlurCommitRef,
  getUpdatePayload,
}: CartEditableQuantityInputProps) {
  const quantityDeltaRef = useRef(0);
  const updateLineIds = getUpdatePayload(quantity).lines.map((l) => l.id);
  const updateFetcherKey = getUpdateKey(updateLineIds);
  const removeLineIds = useMemo(
    () => groupLineIds ?? [line.id],
    [groupLineIds, line.id],
  );
  const removeFetcherKey = getRemoveKey(removeLineIds);

  // Keyed fetchers for direct submission
  const updateFetcher = useFetcher<CartActionData>({key: updateFetcherKey});
  const removeFetcher = useFetcher<CartActionData>({key: removeFetcherKey});

  // Track inline source for resetOnError behavior
  const isInlineUpdateSource = useInlineSourceTracking({
    fetcher: updateFetcher,
    inlineSourceInputName: INLINE_UPDATE_SOURCE_INPUT,
  });

  const handleCommit = useCallback(
    (newQuantity: number) => {
      const update = getUpdatePayload(newQuantity);
      quantityDeltaRef.current = update.lineDelta;

      const formData: Record<string, string> = {
        [CartForm.INPUT_NAME]: JSON.stringify({
          action: CartForm.ACTIONS.LinesUpdate,
          inputs: {lines: update.lines},
        }),
        [INLINE_UPDATE_SOURCE_INPUT]: '1',
      };
      void updateFetcher.submit(formData, {method: 'post', action: '/cart'});
    },
    [getUpdatePayload, updateFetcher],
  );

  const handleRemove = useCallback(() => {
    const formData: Record<string, string> = {
      [CartForm.INPUT_NAME]: JSON.stringify({
        action: CartForm.ACTIONS.LinesRemove,
        inputs: {lineIds: removeLineIds},
      }),
      [INLINE_REMOVE_SOURCE_INPUT]: '1',
    };
    void removeFetcher.submit(formData, {method: 'post', action: '/cart'});
  }, [removeFetcher, removeLineIds]);

  return (
    <>
      <CartQuantityInput
        value={quantity}
        maxValue={maxValue}
        className={className}
        disabled={disabled}
        resetOnError={
          isInlineUpdateSource &&
          updateFetcher.state === 'idle' &&
          !!updateFetcher.data?.errors?.length
        }
        skipBlurCommitRef={skipBlurCommitRef}
        onCommit={handleCommit}
        onRemove={handleRemove}
      />

      {/* Tracking components for update/remove fetchers */}
      <CartLineUpdateButtonContent
        fetcher={updateFetcher}
        line={line}
        quantityDelta={quantityDeltaRef}
        trackingSource="inline"
      >
        <></>
      </CartLineUpdateButtonContent>

      <CartLineRemoveFormContent
        fetcher={removeFetcher}
        line={line}
        trackingSource="inline"
        variant="inline"
      >
        <></>
      </CartLineRemoveFormContent>
    </>
  );
}

/**
 * Provides the controls to update the quantity of a line item in the cart.
 * These controls are disabled when the line item is new, and the server
 * hasn't yet responded that it was successfully added to the cart.
 */
export const CartLineQuantity = memo(function CartLineQuantity({
  line,
  isMobile,
  variant = 'standard',
  groupLineIds,
  groupLines,
}: {
  line: CartLine;
  isMobile: boolean;
  variant?: 'standard' | 'addon' | 'compact-addon';
  groupLineIds?: string[];
  groupLines?: CartLine[];
}) {
  const buttonSize = isMobile ? 'sm' : 'default';
  const isCompact = variant === 'compact-addon';
  const isAddon = variant !== 'standard';
  const skipBlurCommitRef = useRef(false);
  const markSkipBlurCommit = useCallback(() => {
    skipBlurCommitRef.current = true;
    requestAnimationFrame(() => {
      skipBlurCommitRef.current = false;
    });
  }, []);

  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity, isOptimistic} = line;

  if (isAddon) {
    return (
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'font-medium text-muted-foreground',
            isCompact ? 'text-sm' : 'text-base',
          )}
        >
          {quantity}
        </span>
      </div>
    );
  }

  const prevQuantity = Math.max(0, quantity - 1);
  const nextQuantity = Math.min(CART_QUANTITY_MAX, quantity + 1);
  const selectedVariant = getSelectedVariantForOptimistic(line);
  const merchandiseId = line.merchandise?.id;
  const buildGroupedUpdates = (newMainQuantity: number) => {
    if (isAddon || !groupLines?.length) return null;

    const baseMainQuantity = Math.max(1, quantity);
    const updates: OptimisticCartLineUpdateInput[] = [
      {
        id: lineId,
        quantity: newMainQuantity,
        selectedVariant,
        merchandiseId,
      },
    ];
    const lineDelta = newMainQuantity - quantity;

    for (const groupLine of groupLines) {
      if (groupLine.id === lineId) continue;
      if (!isAnyAddonLine(groupLine)) continue;
      const addonQuantity = groupLine.quantity ?? 0;

      if (addonQuantity % baseMainQuantity !== 0) continue;
      const perSetQuantity = addonQuantity / baseMainQuantity;
      if (perSetQuantity <= 0) continue;

      const nextAddonQuantity = perSetQuantity * newMainQuantity;
      updates.push({
        id: groupLine.id,
        quantity: nextAddonQuantity,
        selectedVariant: getSelectedVariantForOptimistic(groupLine),
        merchandiseId: groupLine.merchandise?.id,
      });
    }

    return {lines: updates, lineDelta};
  };

  const getUpdatePayload = (newQuantity: number) => {
    const groupedUpdate = buildGroupedUpdates(newQuantity);
    if (groupedUpdate) return groupedUpdate;

    return {
      lines: [
        {
          id: lineId,
          quantity: newQuantity,
          selectedVariant,
          merchandiseId,
        },
      ],
      lineDelta: newQuantity - quantity,
    };
  };

  const prevUpdate = getUpdatePayload(prevQuantity);
  const nextUpdate = getUpdatePayload(nextQuantity);
  const iconSize = getIconSize(isCompact, isMobile);
  const buttonSizeClass = getButtonSize(isCompact, isMobile);
  const inputClassName = cn(
    isCompact
      ? 'text-xs min-w-[0.75rem]'
      : isMobile
        ? 'text-sm min-w-[1rem]'
        : 'text-base min-w-[2rem]',
  );

  return (
    <QuantityControls
      value={quantity}
      className="py-0"
      valueClassName={inputClassName}
      valueAriaLabel={`Quantity: ${quantity}`}
      editableValue={
        <CartEditableQuantityInput
          line={line}
          quantity={quantity}
          maxValue={CART_QUANTITY_MAX}
          className={inputClassName}
          disabled={!!isOptimistic}
          groupLineIds={groupLineIds}
          skipBlurCommitRef={skipBlurCommitRef}
          getUpdatePayload={getUpdatePayload}
        />
      }
      decrementControl={
        quantity <= 1 ? (
          <CartLineRemoveButton
            lineIds={groupLineIds ?? [lineId]}
            line={line}
            disabled={!!isOptimistic}
            variant="inline"
            className={cn(QUANTITY_BUTTON_CLASSNAME, buttonSizeClass)}
            isQuantityAction
            onQuantityActionPointerDown={markSkipBlurCommit}
          >
            <Trash2 className={iconSize} />
          </CartLineRemoveButton>
        ) : (
          <CartLineUpdateButton
            lines={prevUpdate.lines}
            line={line}
            quantityDelta={prevUpdate.lineDelta}
          >
            <Button
              type="submit"
              variant="ghost"
              size={buttonSize}
              aria-label="Decrease quantity"
              disabled={!!isOptimistic}
              className={cn(QUANTITY_BUTTON_CLASSNAME, buttonSizeClass)}
              onPointerDownCapture={markSkipBlurCommit}
              data-cart-quantity-action
            >
              <Minus className={iconSize} />
            </Button>
          </CartLineUpdateButton>
        )
      }
      incrementControl={
        <CartLineUpdateButton
          lines={nextUpdate.lines}
          line={line}
          quantityDelta={nextUpdate.lineDelta}
        >
          <Button
            type="submit"
            variant="ghost"
            size={buttonSize}
            aria-label="Increase quantity"
            disabled={!!isOptimistic || quantity >= CART_QUANTITY_MAX}
            className={cn(QUANTITY_BUTTON_CLASSNAME, buttonSizeClass)}
            onPointerDownCapture={markSkipBlurCommit}
            data-cart-quantity-action
          >
            <Plus className={iconSize} />
          </Button>
        </CartLineUpdateButton>
      }
    />
  );
});
