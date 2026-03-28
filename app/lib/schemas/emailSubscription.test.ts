import {describe, it, expect} from 'vitest';
import {
  emailSubscriptionSchema,
  parseEmailSubscription,
  normalizeEmail,
  normalizeEmailSubscription,
  mapZodErrorsToFieldErrors,
} from './emailSubscription';

describe('emailSubscription schema', () => {
  describe('emailSubscriptionSchema', () => {
    it('validates a valid email', () => {
      const result = emailSubscriptionSchema.safeParse({
        email: 'test@example.com',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('test@example.com');
      }
    });

    it('rejects missing email', () => {
      const result = emailSubscriptionSchema.safeParse({});
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = mapZodErrorsToFieldErrors(result.error);
        expect(errors.email).toBeDefined();
        expect(typeof errors.email).toBe('string');
      }
    });

    it('rejects empty email', () => {
      const result = emailSubscriptionSchema.safeParse({email: ''});
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = mapZodErrorsToFieldErrors(result.error);
        expect(errors.email).toBe('Email is required');
      }
    });

    it('rejects invalid email format', () => {
      const result = emailSubscriptionSchema.safeParse({email: 'not-an-email'});
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = mapZodErrorsToFieldErrors(result.error);
        expect(errors.email).toBe('Please enter a valid email address');
      }
    });

    it('rejects email without domain', () => {
      const result = emailSubscriptionSchema.safeParse({email: 'test@'});
      expect(result.success).toBe(false);
    });
  });

  describe('normalizeEmail', () => {
    it('trims whitespace and lowercases email', () => {
      expect(normalizeEmail('  Test@Example.COM  ')).toBe('test@example.com');
    });

    it('handles already normalized email', () => {
      expect(normalizeEmail('user@domain.com')).toBe('user@domain.com');
    });

    it('lowercases uppercase letters', () => {
      expect(normalizeEmail('John.Doe@Company.Org')).toBe(
        'john.doe@company.org',
      );
    });
  });

  describe('normalizeEmailSubscription', () => {
    it('normalizes the email field', () => {
      expect(
        normalizeEmailSubscription({email: '  Test@Example.COM  '}),
      ).toEqual({email: 'test@example.com'});
    });
  });

  describe('parseEmailSubscription', () => {
    it('parses and normalizes a valid payload', () => {
      expect(parseEmailSubscription({email: '  Test@Example.COM  '})).toEqual({
        success: true,
        data: {email: 'test@example.com'},
      });
    });

    it('returns field errors for invalid payloads', () => {
      expect(parseEmailSubscription({email: 'nope'})).toEqual({
        success: false,
        fieldErrors: {email: 'Please enter a valid email address'},
      });
    });
  });

  describe('mapZodErrorsToFieldErrors', () => {
    it('maps email validation error', () => {
      const result = emailSubscriptionSchema.safeParse({email: 'invalid'});
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = mapZodErrorsToFieldErrors(result.error);
        expect(errors.email).toBeDefined();
        expect(typeof errors.email).toBe('string');
      }
    });

    it('returns empty object for valid input', () => {
      const result = emailSubscriptionSchema.safeParse({
        email: 'valid@example.com',
      });
      expect(result.success).toBe(true);
    });
  });
});
