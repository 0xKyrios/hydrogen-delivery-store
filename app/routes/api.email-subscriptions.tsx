import type {Route} from './+types/api.email-subscriptions';
import {parseEmailSubscription} from '~/lib/schemas/emailSubscription';
import {SITE} from '~/lib/config/site';

export type SubscriptionSuccessResponse = {
  subscribed: true;
  alreadySubscribed: boolean;
};

export type SubscriptionAcceptedResponse = {
  accepted: true;
};

export type SubscriptionErrorResponse = {
  error: string;
  fieldErrors?: {email?: string};
};

export type SubscriptionResponse =
  | SubscriptionSuccessResponse
  | SubscriptionAcceptedResponse
  | SubscriptionErrorResponse;

export async function action({
  request,
  context,
}: Route.ActionArgs): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonError('Method not allowed', 405);
  }

  // Parse JSON body safely
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError('Invalid JSON body', 400);
  }

  const parseResult = parseEmailSubscription(body);
  if (!parseResult.success) {
    return jsonResponse<SubscriptionErrorResponse>(
      {
        error: 'Validation failed',
        fieldErrors: parseResult.fieldErrors,
      },
      400,
    );
  }

  if (!SITE.integrations.newsletterBackendUrl) {
    return jsonError('Newsletter subscriptions are not configured', 503);
  }

  const apiKey = context.env.INTERNAL_API_KEY;
  if (!apiKey) {
    console.error(
      '[email-subscriptions] INTERNAL_API_KEY not configured in environment',
    );
    return jsonError('Service configuration error', 500);
  }

  // Call backend
  try {
    const response = await fetch(SITE.integrations.newsletterBackendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-API-Key': apiKey,
      },
      body: JSON.stringify(parseResult.data),
    });

    // Preserve backend status codes for specific cases
    if (
      response.status === 401 ||
      response.status === 403 ||
      response.status === 405 ||
      response.status === 502 ||
      response.status === 503
    ) {
      const errorData = await safeParseJsonResponse(response);
      return jsonResponse<SubscriptionErrorResponse>(
        {
          error:
            (errorData?.error as string | undefined) ??
            getErrorMessageForStatus(response.status),
          fieldErrors: errorData?.fieldErrors as {email?: string} | undefined,
        },
        response.status,
      );
    }

    // Handle success (200) and validation errors (400)
    if (response.status === 200) {
      const data = await safeParseJsonResponse(response);

      if (data?.subscribed !== true) {
        return jsonResponse<SubscriptionAcceptedResponse>({accepted: true});
      }

      const alreadySubscribed = Boolean(data?.alreadySubscribed);
      return jsonResponse<SubscriptionSuccessResponse>({
        subscribed: true,
        alreadySubscribed,
      });
    }

    if (response.status === 400) {
      const data = await safeParseJsonResponse(response);
      const error = (data?.error as string | undefined) ?? 'Invalid request';

      return jsonResponse<SubscriptionErrorResponse>(
        {
          error,
          fieldErrors:
            (data?.fieldErrors as {email?: string} | undefined) ??
            inferEmailFieldErrors(error),
        },
        400,
      );
    }

    // Unexpected status code
    console.error(
      '[email-subscriptions] Unexpected backend status:',
      response.status,
    );
    return jsonError('Unexpected server error', 500);
  } catch (error) {
    console.error('[email-subscriptions] Backend request failed:', error);
    return jsonError('Failed to connect to subscription service', 500);
  }
}

function jsonResponse<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}

function jsonError(message: string, status: number): Response {
  return jsonResponse<SubscriptionErrorResponse>({error: message}, status);
}

async function safeParseJsonResponse(
  response: Response,
): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getErrorMessageForStatus(status: number): string {
  switch (status) {
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 405:
      return 'Method not allowed';
    case 502:
      return 'Bad gateway';
    case 503:
      return 'Service unavailable';
    default:
      return 'Server error';
  }
}

function inferEmailFieldErrors(error: string): {email?: string} | undefined {
  const normalizedError = error.toLowerCase();

  if (!normalizedError.includes('email')) {
    return undefined;
  }

  return {
    email: error,
  };
}
