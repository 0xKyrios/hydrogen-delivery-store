import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

export type DiscountAllocationType = 'code' | 'automatic';

export type AggregatedDiscount = {
  type: DiscountAllocationType;
  label: string;
  totalAmount: MoneyV2;
};

export type DiscountRowData = {
  code: string;
  amount: MoneyV2;
  isRemovable: boolean;
};
