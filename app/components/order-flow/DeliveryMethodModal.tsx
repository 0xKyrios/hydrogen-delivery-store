import {useEffect, useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {
  deliveryMethodSchema,
  type DeliveryMethod,
} from '~/lib/schemas/orderSelection';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '~/components/ui/dialog';
import {ToggleGroup, ToggleGroupItem} from '~/components/ui/toggle-group';
import {Button} from '~/components/ui/button';
import {Card, CardContent} from '~/components/ui/card';
import {Truck, Store, MapPin} from '~/components/icons/lucide';
import {SHOP_INFO} from '~/lib/constants/shop';
import type {FulfillmentMethod} from '~/lib/types/order';

interface DeliveryMethodModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMethod: FulfillmentMethod | null;
  preferredMethod?: FulfillmentMethod | null;
  onSave: (data: DeliveryMethod) => void | Promise<void>;
  onCompleted?: () => void;
}

export function DeliveryMethodModal({
  open,
  onOpenChange,
  currentMethod,
  preferredMethod,
  onSave,
  onCompleted,
}: DeliveryMethodModalProps) {
  const {
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: {isValid},
  } = useForm<DeliveryMethod>({
    resolver: zodResolver(deliveryMethodSchema),
    defaultValues: {
      method: currentMethod ?? undefined,
    },
    mode: 'onChange',
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      reset({method: preferredMethod ?? currentMethod ?? undefined});
    } else {
      setIsSaving(false);
    }
  }, [open, currentMethod, preferredMethod, reset]);

  const method = watch('method');

  const onSubmit = async (data: DeliveryMethod) => {
    setIsSaving(true);
    try {
      await onSave(data);
      onOpenChange(false);
      onCompleted?.();
    } catch {
      // OrderContext shows error toast, keep modal open for retry
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>How would you like to receive your order?</DialogTitle>
          <DialogDescription className="sr-only">
            Choose delivery or pickup for your order.
          </DialogDescription>
        </DialogHeader>

        <ToggleGroup
          type="single"
          value={method ?? ''}
          onValueChange={(value) => {
            if (value === 'delivery' || value === 'pickup') {
              setValue('method', value, {shouldValidate: true});
            }
          }}
          className="grid grid-cols-2 gap-4"
        >
          <ToggleGroupItem
            value="delivery"
            variant="orderFlow"
            className="flex flex-col gap-2 h-20"
            aria-label="Delivery"
          >
            <Truck className="size-8" strokeWidth={1.5} />
            <span>Delivery</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="pickup"
            variant="orderFlow"
            className="flex flex-col gap-2 h-20"
            aria-label="Pickup"
          >
            <Store className="size-8" strokeWidth={1.5} />
            <span>Pickup</span>
          </ToggleGroupItem>
        </ToggleGroup>

        {method === 'pickup' && (
          <Card className="bg-surface-50 border-border">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium">{SHOP_INFO.address}</p>
                  <p>{SHOP_INFO.businessHours}</p>
                  <p>{SHOP_INFO.appointmentNote}</p>
                  <p>{SHOP_INFO.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <DialogFooter>
          <Button
            onClick={() => void handleSubmit(onSubmit)()}
            disabled={!isValid || isSaving}
            isLoading={isSaving}
            loadingText="Saving..."
            className="w-full"
          >
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
