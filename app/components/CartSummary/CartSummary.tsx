import type {CartSummaryProps} from './types';
import {useState} from 'react';
import {useRouteLoaderData} from 'react-router';
import {MoneyDisplay} from '~/components/MoneyDisplay';
import {useOrderContext} from '~/lib/contexts/OrderContext';
import {DeliveryProgressBar} from '~/components/DeliveryProgressBar';
import {Card} from '../ui/card';
import {cn} from '~/lib/utils';
import {useCartLayout} from '~/hooks/useCartLayout';
import type {RootLoader} from '~/root';

import {SummaryRow} from './SummaryRow';
import {DeliveryCostDisplay} from './DeliveryCostDisplay';
import {CartCheckoutActions} from './CartCheckoutActions';
import {CartDiscountOrGiftCard} from './CartDiscountOrGiftCard';
import {useCartSummaryPricing} from './useCartSummaryPricing';
import {useAnchorSync} from './useAnchorSync';

export function CartSummary({
  cart,
  layout,
  validationError,
  checkoutFetcher,
}: CartSummaryProps) {
  const {isMobile} = useCartLayout(layout);
  const {selection} = useOrderContext();
  const rootData = useRouteLoaderData<RootLoader>('root');
  const deliveryTiers = rootData?.deliveryTiers;
  const [isCodeInputOpen, setIsCodeInputOpen] = useState(false);

  useAnchorSync({layout, validationError});

  const isDeliveryMethod = selection?.method === 'delivery';

  const pricing = useCartSummaryPricing({
    cart,
    isDeliveryMethod,
    selection,
    deliveryVariantMap: rootData?.deliveryVariantMap ?? null,
  });

  return (
    <Card
      className={cn(
        'overflow-hidden bg-background',
        isMobile
          ? 'rounded-t-xl border-t shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.1)]'
          : 'rounded-lg border shadow-sm',
      )}
    >
      <div
        className={cn(
          isMobile ? 'space-y-1.5 pt-2 px-4 pb-3' : 'space-y-2.5 px-6 py-3.5',
        )}
      >
        {pricing.showDeliveryProgress && deliveryTiers && (
          <div className={cn(isMobile ? 'pb-1.5 -mx-2' : 'pb-2 -mx-2.5')}>
            <DeliveryProgressBar
              subtotal={pricing.deliverySubtotal}
              config={deliveryTiers}
              currencyCode={pricing.subtotalAmount?.currencyCode}
              hasShippingDiscount={pricing.hasShippingDiscount}
            />
          </div>
        )}

        <div className={cn(isMobile ? 'pb-0' : 'pb-0.5')}>
          <h3
            className={cn('font-semibold', isMobile ? 'text-lg' : 'text-2xl')}
          >
            Order Summary
          </h3>
        </div>

        <SummaryRow
          label="Subtotal"
          isMobile={isMobile}
          value={
            pricing.subtotalAmount ? (
              <MoneyDisplay data={pricing.subtotalAmount} />
            ) : (
              '-'
            )
          }
        />

        <CartDiscountOrGiftCard
          discountCodes={cart?.discountCodes}
          discountAmount={pricing.cartDiscountAmount}
          appliedGiftCards={cart?.appliedGiftCards}
          isMobile={isMobile}
          isInputOpen={isCodeInputOpen}
          onInputToggle={() => setIsCodeInputOpen(!isCodeInputOpen)}
        />

        {pricing.showDeliveryProgress &&
          pricing.originalDeliveryCost?.amount && (
            <SummaryRow
              label="Delivery"
              isMobile={isMobile}
              value={
                <DeliveryCostDisplay
                  discountedCost={pricing.discountedDeliveryCost}
                  originalCost={pricing.originalDeliveryCost}
                  hasDiscount={pricing.shippingDiscountAmount > 0}
                />
              }
            />
          )}

        {pricing.showSurcharge && (
          <SummaryRow
            label="Seasonal Surcharge"
            isMobile={isMobile}
            value={
              <MoneyDisplay
                data={{
                  amount: pricing.deliverySurcharge.toFixed(2),
                  currencyCode: pricing.surchargeCurrencyCode ?? 'SGD',
                }}
              />
            }
          />
        )}

        <CartCheckoutActions
          checkoutUrl={cart?.checkoutUrl}
          cart={cart}
          validationError={validationError}
          isMobile={isMobile}
          checkoutFetcher={checkoutFetcher}
          isDeliveryDateFull={pricing.isSelectedDateFull}
        />
      </div>
    </Card>
  );
}
