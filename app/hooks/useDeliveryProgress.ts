import {useMemo} from 'react';
import {
  type DeliveryTiersConfig,
  type DeliveryProgressState,
  DEFAULT_DELIVERY_TIERS,
} from '~/lib/types/delivery';

/**
 * Hook to calculate delivery progress based on cart subtotal
 */
export function useDeliveryProgress(
  subtotal: number,
  config: DeliveryTiersConfig = DEFAULT_DELIVERY_TIERS,
): DeliveryProgressState {
  return useMemo(() => {
    const {tiers, freeThreshold} = config;

    // Find current tier (gap-tolerant: last tier where subtotal >= min)
    let currentTierIndex = 0;
    for (let i = tiers.length - 1; i >= 0; i--) {
      if (subtotal >= tiers[i].min) {
        currentTierIndex = i;
        break;
      }
    }

    const currentTier = tiers[currentTierIndex];
    const nextTier = tiers[currentTierIndex + 1] || null;

    const isFreeDelivery = subtotal >= freeThreshold;
    const amountToFreeDelivery = Math.max(0, freeThreshold - subtotal);
    const amountToNextTier = nextTier
      ? Math.max(0, nextTier.min - subtotal)
      : 0;

    const progressPercent = Math.min(100, (subtotal / freeThreshold) * 100);

    const currentFee = currentTier.fee;
    const savingsAtNextTier =
      nextTier !== null ? currentTier.fee - nextTier.fee : null;

    return {
      currentTier,
      nextTier,
      amountToNextTier,
      amountToFreeDelivery,
      progressPercent,
      isFreeDelivery,
      currentFee,
      savingsAtNextTier,
      freeThreshold,
    };
  }, [subtotal, config]);
}
