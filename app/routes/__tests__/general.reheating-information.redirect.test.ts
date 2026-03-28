import {loader} from '../general.reheating-information';

async function expectRedirect(
  loaderPromise: Promise<unknown>,
  expectedLocation: string,
) {
  try {
    await loaderPromise;
    throw new Error('Expected loader to throw a redirect response.');
  } catch (error) {
    expect(error).toBeInstanceOf(Response);
    expect((error as Response).status).toBe(301);
    expect((error as Response).headers.get('Location')).toBe(expectedLocation);
  }
}

describe('legacy general reheating redirect', () => {
  it('redirects /general/reheating-information to /faq/reheating-information with a 301', async () => {
    const request = new Request(
      'https://example.com/general/reheating-information',
    );

    await expectRedirect(
      loader({request} as Parameters<typeof loader>[0]),
      '/faq/reheating-information',
    );
  });

  it('preserves locale prefix and query params during redirect', async () => {
    const request = new Request(
      'https://example.com/en/general/reheating-information?ref=footer',
    );

    await expectRedirect(
      loader({request} as Parameters<typeof loader>[0]),
      '/en/faq/reheating-information?ref=footer',
    );
  });
});
