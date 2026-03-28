import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

vi.mock('~/lib/config/site', async () => {
  const actual =
    await vi.importActual<typeof import('~/lib/config/site')>(
      '~/lib/config/site',
    );

  return {
    ...actual,
    SITE: {
      ...actual.SITE,
      integrations: {
        ...actual.SITE.integrations,
        newsletterBackendUrl: 'https://example.com/api/email-subscriptions',
      },
    },
  };
});

import {action} from '../api.email-subscriptions';
import {SITE} from '~/lib/config/site';

const fetchMock = vi.fn<typeof fetch>();

describe('api.email-subscriptions action', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('returns 405 for non-POST requests', async () => {
    const response = await runAction(
      new Request('https://example.com/api/email-subscriptions'),
    );

    expect(response.status).toBe(405);
    await expect(response.json()).resolves.toEqual({
      error: 'Method not allowed',
    });
  });

  it('returns 400 for malformed JSON', async () => {
    const response = await runAction(
      new Request('https://example.com/api/email-subscriptions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: '{bad json',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: 'Invalid JSON body',
    });
  });

  it('returns 400 with field errors for invalid email', async () => {
    const response = await runAction(jsonRequest({email: ' not-an-email '}));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: 'Validation failed',
      fieldErrors: {email: 'Please enter a valid email address'},
    });
  });

  it('returns 500 when INTERNAL_API_KEY is missing', async () => {
    const response = await runAction(
      jsonRequest({email: 'hello@example.com'}),
      {
        env: {INTERNAL_API_KEY: undefined},
      },
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: 'Service configuration error',
    });
  });

  it('normalizes email and passes through success responses', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({subscribed: true, alreadySubscribed: false}, 200),
    );

    const response = await runAction(
      jsonRequest({email: '  Hello@Example.COM '}),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      SITE.integrations.newsletterBackendUrl,
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-API-Key': 'test-key',
        },
        body: JSON.stringify({email: 'hello@example.com'}),
      }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      subscribed: true,
      alreadySubscribed: false,
    });
  });

  it('passes through already subscribed responses', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({subscribed: true, alreadySubscribed: true}, 200),
    );

    const response = await runAction(jsonRequest({email: 'hello@example.com'}));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      subscribed: true,
      alreadySubscribed: true,
    });
  });

  it('treats malformed 200 responses as accepted without confirmed subscription', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('ok', {
        status: 200,
        headers: {'Content-Type': 'text/plain'},
      }),
    );

    const response = await runAction(jsonRequest({email: 'hello@example.com'}));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({accepted: true});
  });

  it('maps backend 400 email errors to field errors', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({error: 'invalid email'}, 400),
    );

    const response = await runAction(jsonRequest({email: 'hello@example.com'}));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: 'invalid email',
      fieldErrors: {email: 'invalid email'},
    });
  });

  it.each([401, 403, 405, 502, 503])(
    'preserves backend %i errors',
    async (status) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({error: `status ${status}`}, status),
      );

      const response = await runAction(
        jsonRequest({email: 'hello@example.com'}),
      );

      expect(response.status).toBe(status);
      await expect(response.json()).resolves.toEqual({
        error: `status ${status}`,
      });
    },
  );

  it('falls back safely when the backend returns malformed JSON', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('oops', {
        status: 503,
        headers: {'Content-Type': 'text/plain'},
      }),
    );

    const response = await runAction(jsonRequest({email: 'hello@example.com'}));

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: 'Service unavailable',
    });
  });

  it('returns a safe 500 when the backend request throws', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network down'));

    const response = await runAction(jsonRequest({email: 'hello@example.com'}));

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: 'Failed to connect to subscription service',
    });
  });
});

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/email-subscriptions', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json'},
  });
}

async function runAction(
  request: Request,
  options?: {env?: Record<string, string | undefined>},
): Promise<Response> {
  return action({
    request,
    context: {
      env: {
        INTERNAL_API_KEY: 'test-key',
        ...options?.env,
      },
    },
  } as Parameters<typeof action>[0]);
}
