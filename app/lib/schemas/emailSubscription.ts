import {z} from 'zod';

export const emailSubscriptionSchema = z.object({
  email: z
    .string()
    .min(1, {message: 'Email is required'})
    .email({message: 'Please enter a valid email address'}),
});

export type EmailSubscription = z.infer<typeof emailSubscriptionSchema>;

export interface EmailFieldErrors {
  email?: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeEmailSubscription(
  input: EmailSubscription,
): EmailSubscription {
  return {
    email: normalizeEmail(input.email),
  };
}

export function mapZodErrorsToFieldErrors(error: z.ZodError): EmailFieldErrors {
  const fieldErrors: EmailFieldErrors = {};
  const emailError = error.issues.find((issue) => issue.path[0] === 'email');

  if (emailError) {
    fieldErrors.email = emailError.message;
  }

  return fieldErrors;
}

export function parseEmailSubscription(
  input: unknown,
):
  | {success: true; data: EmailSubscription}
  | {success: false; fieldErrors: EmailFieldErrors} {
  if (!input || typeof input !== 'object') {
    return {
      success: false,
      fieldErrors: {email: 'Please enter a valid email address'},
    };
  }

  const {email} = input as Record<string, unknown>;
  const normalizedInput = {
    email: typeof email === 'string' ? normalizeEmail(email) : email,
  };

  const result = emailSubscriptionSchema.safeParse(normalizedInput);

  if (!result.success) {
    return {
      success: false,
      fieldErrors: mapZodErrorsToFieldErrors(result.error),
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
