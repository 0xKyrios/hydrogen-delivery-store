export interface DeliveryTier {
  min: number;
  /** Upper bound for tier (used for configuration clarity, not enforced in logic) */
  max: number | null;
  fee: number;
  label: string;
}

export interface DeliveryTiersConfig {
  tiers: DeliveryTier[];
  freeThreshold: number;
}

export interface DeliveryProgressState {
  currentTier: DeliveryTier;
  nextTier: DeliveryTier | null;
  amountToNextTier: number;
  amountToFreeDelivery: number;
  progressPercent: number;
  isFreeDelivery: boolean;
  currentFee: number;
  savingsAtNextTier: number | null;
  freeThreshold: number;
}

export const DEFAULT_DELIVERY_TIERS: DeliveryTiersConfig = {
  tiers: [
    {min: 0, max: 37.99, fee: 25, label: 'Small order fee'},
    {min: 38, max: 89.99, fee: 12, label: 'Standard delivery'},
    {min: 90, max: null, fee: 0, label: 'Free delivery'},
  ],
  freeThreshold: 90,
};
