import {describe, it, expect} from 'vitest';
import {deliveryMethodSchema, deliveryDetailsSchema} from './orderSelection';

describe('orderSelection schemas', () => {
  describe('deliveryMethodSchema', () => {
    it('validates delivery method', () => {
      const result = deliveryMethodSchema.safeParse({method: 'delivery'});
      expect(result.success).toBe(true);
    });

    it('rejects invalid method', () => {
      const result = deliveryMethodSchema.safeParse({method: 'invalid'});
      expect(result.success).toBe(false);
    });
  });

  describe('deliveryDetailsSchema', () => {
    it('validates date and delivery slot', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 2);
      const dateStr = futureDate.toISOString().split('T')[0];

      const result = deliveryDetailsSchema.safeParse({
        date: dateStr,
        slot: '10_15', // Delivery slot
      });
      expect(result.success).toBe(true);
    });

    it('validates date and pickup slot', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 2);
      const dateStr = futureDate.toISOString().split('T')[0];

      const result = deliveryDetailsSchema.safeParse({
        date: dateStr,
        slot: '11_12', // Pickup slot
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid slot', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 2);
      const dateStr = futureDate.toISOString().split('T')[0];

      const result = deliveryDetailsSchema.safeParse({
        date: dateStr,
        slot: 'invalid',
      });
      expect(result.success).toBe(false);
    });
  });
});
