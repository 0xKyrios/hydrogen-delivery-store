import {describe, it, expect} from 'vitest';
import {renderHook} from '@testing-library/react';
import {useDeliveryProgress} from '~/hooks/useDeliveryProgress';

describe('useDeliveryProgress', () => {
  it('returns first tier for $0 subtotal', () => {
    const {result} = renderHook(() => useDeliveryProgress(0));
    expect(result.current.currentTier.label).toBe('Small order fee');
    expect(result.current.currentTier.fee).toBe(25);
    expect(result.current.nextTier?.min).toBe(38);
    expect(result.current.isFreeDelivery).toBe(false);
    expect(result.current.amountToFreeDelivery).toBe(90);
  });

  it('returns second tier for $40 subtotal', () => {
    const {result} = renderHook(() => useDeliveryProgress(40));
    expect(result.current.currentTier.label).toBe('Standard delivery');
    expect(result.current.currentFee).toBe(12);
    expect(result.current.nextTier?.min).toBe(90);
    expect(result.current.savingsAtNextTier).toBe(12); // 12 - 0
    expect(result.current.amountToNextTier).toBe(50); // 90 - 40
  });

  it('returns free delivery for $100 subtotal', () => {
    const {result} = renderHook(() => useDeliveryProgress(100));
    expect(result.current.isFreeDelivery).toBe(true);
    expect(result.current.currentFee).toBe(0);
    expect(result.current.progressPercent).toBe(100);
    expect(result.current.amountToFreeDelivery).toBe(0);
  });

  it('calculates savings correctly', () => {
    const {result} = renderHook(() => useDeliveryProgress(89));
    expect(result.current.currentTier.label).toBe('Standard delivery');
    expect(result.current.currentFee).toBe(12);
    expect(result.current.nextTier?.min).toBe(90);
    expect(result.current.savingsAtNextTier).toBe(12); // 12 - 0
  });
});
