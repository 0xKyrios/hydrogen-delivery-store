import {useMemo} from 'react';
import {AddOnsSection} from './AddOnsSection';
import {useAddOns} from '~/hooks/useAddOns';
import type {AddOnsPanelProps} from './types';

export function AddOnsPanel({
  variants,
  parentMerchandiseId,
  bundleId,
  mainQuantity = 1,
  defaultCollapsed = false,
  children,
}: AddOnsPanelProps) {
  const {quantities, totalPrice, updateQuantity, getCartLines} = useAddOns(
    variants,
    mainQuantity,
  );

  const addonCartLines = useMemo(
    () => getCartLines(parentMerchandiseId, bundleId),
    [parentMerchandiseId, bundleId, getCartLines],
  );

  return (
    <>
      <AddOnsSection
        variants={variants}
        quantities={quantities}
        onQuantityChange={updateQuantity}
        defaultCollapsed={defaultCollapsed}
      />
      {children({addonsTotalPrice: totalPrice, addonCartLines})}
    </>
  );
}
