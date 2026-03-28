import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {
  deliveryDetailsSchema,
  type DeliveryDetails,
} from '~/lib/schemas/orderSelection';
import {addMonths, startOfMonth} from 'date-fns';
import {useRouteLoaderData} from 'react-router';
import {parseDateOnlyUtc, toLocalDateString} from '~/lib/utils/dateFormatting';
import {cn} from '~/lib/utils';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Loader2,
} from '~/components/icons/lucide';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '~/components/ui/dialog';
import {Calendar} from '~/components/ui/calendar';
import {ToggleGroup, ToggleGroupItem} from '~/components/ui/toggle-group';
import {Button} from '~/components/ui/button';
import {
  getTimeSlotLabel,
  getTimeSlotsForMethod,
  ORDER_DEFAULTS,
} from '~/lib/constants/order';
import {
  formatOrderDate,
  isDateDisabled,
  getDateAvailabilityInfo,
  type DateOverride,
} from '~/lib/utils/dateValidation';
import type {
  CartConflictLine,
  TimeSlot,
  TimeSlotId,
  FulfillmentMethod,
} from '~/lib/types/order';
import type {RootLoader} from '~/root';
import {OrderSelectionConflictError} from '~/lib/errors/OrderSelectionConflictError';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import {ConflictLineItem, type ConflictLineItemData} from './ConflictLineItem';
import {toastCart} from '~/lib/toast-messages';
import {isActiveSeasonalDate} from '~/lib/utils/seasonalDates';
import {isDeliveryDateFull} from '~/lib/utils/deliveryVariants';
import {useOrderSelectionUI} from '~/lib/contexts/OrderSelectionUIContext';

interface DeliveryDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  method: FulfillmentMethod | null;
  currentDate: string | null;
  currentSlot: TimeSlot;
  onSave: (
    data: DeliveryDetails,
    options?: {force?: boolean},
  ) => void | Promise<void>;
  onCompleted?: () => void;
  /** Availability overrides from server (for showing accurate availability messages) */
  availabilityOverrides?: DateOverride[];
}

export function DeliveryDetailsModal({
  open,
  onOpenChange,
  method,
  currentDate,
  currentSlot,
  onSave,
  onCompleted,
  availabilityOverrides = [],
}: DeliveryDetailsModalProps) {
  const {
    control,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: {isValid},
  } = useForm<DeliveryDetails>({
    resolver: zodResolver(deliveryDetailsSchema),
    defaultValues: {
      date: currentDate ?? undefined,
      slot: currentSlot ?? undefined,
    },
    mode: 'onChange',
  });

  // State declarations before effects that use them
  const [pendingConflicts, setPendingConflicts] = useState<{
    selection: DeliveryDetails;
    conflicts: CartConflictLine[];
  } | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Calendar month navigation state
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    if (!currentDate) return new Date();
    const date = parseDateOnlyUtc(currentDate);
    return isNaN(date.getTime()) ? new Date() : date;
  });

  const minMonth = startOfMonth(new Date());
  const maxMonth = addMonths(new Date(), ORDER_DEFAULTS.maxOrderAheadMonths);

  function isMonthInRange(month: Date): boolean {
    return month >= minMonth && month <= maxMonth;
  }

  function navigateToMonth(offset: number) {
    const newMonth = addMonths(calendarMonth, offset);
    if (isMonthInRange(newMonth)) {
      setCalendarMonth(newMonth);
    }
  }

  const goToPrevMonth = () => navigateToMonth(-1);
  const goToNextMonth = () => navigateToMonth(1);

  const handleCalendarMonthChange = (newMonth: Date) => {
    if (isMonthInRange(newMonth)) {
      setCalendarMonth(newMonth);
    }
  };

  const canGoPrev = addMonths(calendarMonth, -1) >= minMonth;
  const canGoNext = addMonths(calendarMonth, 1) <= maxMonth;

  // Touch handling for swipe navigation
  const touchStartXRef = useRef<number | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartXRef.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartXRef.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchStartXRef.current - touchEndX;
    const threshold = 50;

    if (deltaX > threshold) {
      goToNextMonth();
    } else if (deltaX < -threshold) {
      goToPrevMonth();
    }

    touchStartXRef.current = null;
  }

  const renderNavArrow = useCallback(
    (
      direction: 'left' | 'right',
      visible: boolean,
      onClick: () => void,
    ): ReactNode => {
      if (!visible) return null;

      const isLeft = direction === 'left';
      const Icon = isLeft ? ChevronLeftIcon : ChevronRightIcon;
      const label = isLeft ? 'Go to previous month' : 'Go to next month';

      return (
        <button
          type="button"
          className={cn(
            'absolute top-0 z-20 flex h-10 w-10 items-center justify-center',
            'text-muted-foreground/60 transition-colors hover:text-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isLeft ? 'left-0' : 'right-0',
          )}
          onClick={onClick}
          aria-label={label}
        >
          <Icon className="size-4" />
        </button>
      );
    },
    [],
  );

  // Get seasonal event and delivery variant map from root loader
  const rootData = useRouteLoaderData<RootLoader>('root');
  const deliveryVariantMap = rootData?.deliveryVariantMap;
  const seasonalEvent = rootData?.seasonalEvent ?? null;
  const orderSelectionUI = useOrderSelectionUI();

  useEffect(() => {
    if (open && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      const initialDate = pendingConflicts?.selection.date ?? currentDate;
      const initialSlot = pendingConflicts?.selection.slot ?? currentSlot;
      reset({
        date: initialDate ?? undefined,
        slot: initialSlot ?? undefined,
      });

      // Reset calendar month to the initial date
      if (initialDate) {
        const date = parseDateOnlyUtc(initialDate);
        if (!isNaN(date.getTime())) {
          setCalendarMonth(date);
        }
      } else {
        setCalendarMonth(new Date());
      }

      if (pendingConflicts) {
        setPendingConflicts(null);
      }
    } else if (!open && !pendingConflicts) {
      hasInitializedRef.current = false;
      setIsConfirming(false);
      setIsSaving(false);
    }
  }, [open, currentDate, currentSlot, reset, pendingConflicts]);

  const slot = watch('slot');
  const selectedDate = watch('date');

  const isDeliveryFull = Boolean(
    method === 'delivery' &&
    selectedDate &&
    deliveryVariantMap &&
    isDeliveryDateFull(selectedDate, deliveryVariantMap),
  );

  const timeSlots = useMemo(
    () => (method ? getTimeSlotsForMethod(method, selectedDate) : []),
    [method, selectedDate],
  );

  function getGridColumns(slotCount: number): string {
    if (slotCount <= 1) return 'grid-cols-1';
    if (slotCount <= 4) return 'grid-cols-2';
    return 'grid-cols-4';
  }

  // Track if we've initialized the form for this modal session
  const hasInitializedRef = useRef(false);

  const getAvailabilityForDate = useCallback(
    (date: Date) => {
      const dateStr = toLocalDateString(date);
      return getDateAvailabilityInfo(
        dateStr,
        availabilityOverrides,
        new Date(),
        seasonalEvent,
      );
    },
    [availabilityOverrides, seasonalEvent],
  );

  // Memoized matcher function for fresh days (passed to Calendar modifiers)
  const freshDayMatcher = useCallback(
    (date: Date) => getAvailabilityForDate(date).freshAvailable,
    [getAvailabilityForDate],
  );

  // Memoized matcher function for seasonal active dates
  const seasonalDayMatcher = useCallback(
    (date: Date) => getAvailabilityForDate(date).seasonalAvailable,
    [getAvailabilityForDate],
  );

  // Memoized matcher function for seasonal-only dates
  const seasonalOnlyMatcher = useCallback(
    (date: Date) => {
      const info = getAvailabilityForDate(date);
      return info.seasonalAvailable && info.seasonalOnly;
    },
    [getAvailabilityForDate],
  );

  // Auto-clear if selected date becomes unavailable (store closed)
  useEffect(() => {
    if (selectedDate) {
      const info = getDateAvailabilityInfo(
        selectedDate,
        availabilityOverrides,
        new Date(),
        seasonalEvent,
      );
      if (!info.storeOpen) {
        setValue('date', '', {shouldValidate: true});
      }
    }
  }, [selectedDate, availabilityOverrides, setValue, seasonalEvent]);

  // Auto-clear slot if it's invalid for the selected date (e.g. switching to restricted date)
  useEffect(() => {
    if (selectedDate && slot && method) {
      const validSlots = getTimeSlotsForMethod(method, selectedDate);
      const isValidSlot = validSlots.some((s) => s.id === slot);
      if (!isValidSlot) {
        setValue('slot', null as any, {shouldValidate: true});
      }
    }
  }, [selectedDate, slot, method, setValue]);

  const handleConflictCancel = useCallback(() => {
    // Reopen the delivery modal so user can pick a different date
    // The useEffect will restore the pending selection values
    hasInitializedRef.current = false;
    onOpenChange(true);
  }, [onOpenChange]);

  const resetConflictDialog = useCallback(() => {
    setPendingConflicts(null);
    setIsConfirming(false);
  }, []);

  const handleConflictConfirm = async () => {
    if (!pendingConflicts) return;
    setIsConfirming(true);
    try {
      await onSave(pendingConflicts.selection, {force: true});
      toastCart.removeSuccess();
      // Clear conflict and complete - modal is already closed
      setPendingConflicts(null);
      onCompleted?.();
    } catch (error) {
      if (error instanceof OrderSelectionConflictError) {
        // Still have conflicts, update the list
        setPendingConflicts({
          selection: pendingConflicts.selection,
          conflicts: error.conflicts,
        });
      }
      // Other errors are unexpected - OrderContext shows toast
    } finally {
      setIsConfirming(false);
    }
  };

  const onSubmit = async (data: DeliveryDetails) => {
    setIsSaving(true);
    try {
      await onSave(data);
      onOpenChange(false);
      onCompleted?.();
    } catch (error) {
      if (error instanceof OrderSelectionConflictError) {
        // Store conflicts and close the delivery modal
        // The conflict AlertDialog will appear standalone
        setPendingConflicts({selection: data, conflicts: error.conflicts});
        onOpenChange(false);
        return;
      }
      // OrderContext shows error toast for other errors
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrimaryAction = () => {
    if (isDeliveryFull) {
      onOpenChange(false);
      orderSelectionUI.openMethodModal('pickup');
      return;
    }

    void handleSubmit(onSubmit)();
  };

  // Compute availability info for the selected date (used in JSX)
  const availabilityInfo = getDateAvailabilityInfo(
    selectedDate || null,
    availabilityOverrides,
    new Date(),
    seasonalEvent,
  );
  const isStoreClosed = availabilityInfo.reason === 'store_closed';

  const groupedConflicts = useMemo<ConflictLineItemData[]>(() => {
    if (!pendingConflicts?.conflicts.length) return [];
    const groups = new Map<string, ConflictLineItemData>();

    for (const conflict of pendingConflicts.conflicts) {
      const title = conflict.productTitle || conflict.title;
      const rawVariantTitle = conflict.variantTitle || '';
      const variantTitle =
        rawVariantTitle && rawVariantTitle !== 'Default Title'
          ? rawVariantTitle
          : '';
      const groupKey = `${title}::${variantTitle}`;
      const existing = groups.get(groupKey);

      if (existing) {
        groups.set(groupKey, {
          ...existing,
          quantity: existing.quantity + conflict.quantity,
        });
        continue;
      }

      groups.set(groupKey, {
        id: groupKey,
        title,
        variantTitle: variantTitle || undefined,
        quantity: conflict.quantity,
      });
    }

    return Array.from(groups.values());
  }, [pendingConflicts]);
  const pendingDateLabel = formatOrderDate(
    pendingConflicts?.selection.date ?? null,
  );
  const pendingSlotLabel = pendingConflicts?.selection.slot
    ? getTimeSlotLabel(pendingConflicts.selection.slot)
    : null;
  const pendingSelectionLabel = [pendingDateLabel, pendingSlotLabel]
    .filter(Boolean)
    .join(' • ');
  const pendingSelectionNode = pendingSelectionLabel ? (
    <strong>{pendingSelectionLabel}</strong>
  ) : (
    'this date'
  );
  const pendingAvailabilityInfo = pendingConflicts
    ? getDateAvailabilityInfo(
        pendingConflicts.selection.date ?? null,
        availabilityOverrides,
        new Date(),
        seasonalEvent,
      )
    : null;
  const isStoreClosedConflict =
    pendingAvailabilityInfo?.reason === 'store_closed';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-3 sm:p-6 sm:max-w-md gap-2.5 sm:gap-3 overflow-x-hidden">
        <DialogHeader>
          <DialogTitle>Select Date & Time</DialogTitle>
          <DialogDescription className="sr-only">
            Choose a delivery or pickup date and time slot.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          <Controller
            control={control}
            name="date"
            render={({field}) => (
              <div className="relative space-y-2.5">
                {renderNavArrow('left', canGoPrev, goToPrevMonth)}
                {renderNavArrow('right', canGoNext, goToNextMonth)}

                {/* Calendar Container */}
                <div
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className="touch-pan-y overflow-x-hidden"
                >
                  <Calendar
                    mode="single"
                    animate
                    fixedWeeks={false}
                    weekStartsOn={1}
                    month={calendarMonth}
                    onMonthChange={handleCalendarMonthChange}
                    endMonth={addMonths(
                      new Date(),
                      ORDER_DEFAULTS.maxOrderAheadMonths,
                    )}
                    selected={
                      field.value
                        ? new Date(field.value + 'T00:00:00')
                        : undefined
                    }
                    onSelect={(date) => {
                      if (date) {
                        field.onChange(toLocalDateString(date));
                      }
                    }}
                    disabled={(date) =>
                      isDateDisabled(
                        date,
                        undefined,
                        undefined,
                        availabilityOverrides,
                      )
                    }
                    modifiers={{
                      fresh: freshDayMatcher,
                      seasonal: seasonalDayMatcher,
                      seasonalOnly: seasonalOnlyMatcher,
                    }}
                    classNames={{
                      nav: 'hidden',
                      caption_label: 'text-sm sm:text-base font-semibold',
                    }}
                    className="mx-auto w-full [--cell-size:1.8rem] sm:[--cell-size:2.25rem] [--rdp-animation_duration:150ms] [--rdp-animation_timing:ease-out] motion-reduce:[--rdp-animation_duration:0ms]"
                  />
                </div>

                {/* Calendar Legend */}
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-accent" />
                    <span className="text-[11px] sm:text-xs font-medium text-muted-foreground">
                      Fresh Roast
                    </span>
                  </div>
                  {seasonalEvent && (
                    <div className="flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-rose-500" />
                      <span className="text-[11px] sm:text-xs font-medium text-muted-foreground">
                        {seasonalEvent.sectionTitle}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          />

          {/* Availability Status */}
          <div
            className={cn(
              'rounded-md px-2.5 py-2',
              isStoreClosed
                ? 'border border-destructive/30 bg-destructive/5'
                : 'border border-accent/20 bg-surface-50',
            )}
            role={isStoreClosed ? 'alert' : 'status'}
            aria-live={isStoreClosed ? 'assertive' : 'polite'}
            aria-atomic="true"
          >
            <p
              className={cn(
                'text-[11px] sm:text-xs leading-tight',
                isStoreClosed ? 'text-destructive' : 'text-muted-foreground',
              )}
            >
              {isStoreClosed ? (
                availabilityInfo.message
              ) : seasonalEvent &&
                selectedDate &&
                isActiveSeasonalDate(seasonalEvent, selectedDate) ? (
                <>
                  {formatOrderDate(selectedDate)}: {seasonalEvent.sectionTitle}
                  {availabilityInfo.freshAvailable &&
                  !availabilityInfo.seasonalOnly ? (
                    <>, Fresh & Frozen available</>
                  ) : (
                    availabilityInfo.freshAvailable &&
                    availabilityInfo.seasonalOnly && (
                      <>, Fresh Roast unavailable</>
                    )
                  )}
                </>
              ) : (
                availabilityInfo.message
              )}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs sm:text-sm font-semibold">Time Slot</div>
            <ToggleGroup
              type="single"
              value={slot}
              onValueChange={(value) => {
                if (value) {
                  setValue('slot', value as TimeSlotId, {
                    shouldValidate: true,
                  });
                }
              }}
              className={`grid ${getGridColumns(timeSlots.length)} gap-2`}
            >
              {timeSlots.map((timeSlot) => {
                const label = isDeliveryFull ? 'Delivery Full' : timeSlot.label;
                return (
                  <ToggleGroupItem
                    key={timeSlot.id}
                    value={timeSlot.id}
                    variant="orderFlow"
                    className="h-10 sm:h-11"
                    aria-label={label}
                    disabled={isDeliveryFull}
                  >
                    {label}
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
          </div>
        </div>

        <DialogFooter className="mt-1">
          <Button
            onClick={handlePrimaryAction}
            disabled={isDeliveryFull ? isSaving : !isValid || isSaving}
            isLoading={isSaving && !isDeliveryFull}
            loadingText="Saving..."
            className="w-full"
            aria-describedby={
              !isValid && !isDeliveryFull
                ? 'delivery-details-form-error'
                : undefined
            }
          >
            {isDeliveryFull ? 'Switch to Pick Up' : 'Save'}
          </Button>
        </DialogFooter>
        {!isValid && !isDeliveryFull && (
          <p id="delivery-details-form-error" className="sr-only">
            Please select a delivery date and time slot to continue.
          </p>
        )}
      </DialogContent>

      <AlertDialog
        open={Boolean(pendingConflicts)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            resetConflictDialog();
          }
        }}
      >
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isStoreClosedConflict
                ? 'Date unavailable'
                : 'Remove unavailable items?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isStoreClosedConflict ? (
                <>
                  The date {pendingSelectionNode} is unavailable. Choose another
                  date to keep your cart items.
                </>
              ) : (
                <>
                  Changing your delivery to {pendingSelectionNode} will remove
                  the following items from your cart.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="rounded-lg border border-border/60 bg-muted/30 p-3 max-h-80 overflow-y-auto">
            <div className="space-y-1">
              {groupedConflicts.map((conflict) => (
                <ConflictLineItem key={conflict.id} conflict={conflict} />
              ))}
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isConfirming}
              onClick={(event) => {
                event.preventDefault();
                handleConflictCancel();
              }}
            >
              Keep current selection
            </AlertDialogCancel>
            {isStoreClosedConflict ? (
              <AlertDialogAction
                onClick={(event) => {
                  event.preventDefault();
                  handleConflictCancel();
                }}
              >
                Choose another date
              </AlertDialogAction>
            ) : (
              <AlertDialogAction
                disabled={isConfirming}
                onClick={(event) => {
                  event.preventDefault();
                  void handleConflictConfirm();
                }}
              >
                {isConfirming && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                )}
                Update & remove items
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
