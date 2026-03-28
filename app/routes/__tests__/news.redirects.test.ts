import {loader as newsArticleLoader} from '../news.$articleHandle';
import {loader as newsLoader} from '../news._index';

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

describe('legacy news redirects', () => {
  it('redirects /news to /general with a 301', async () => {
    const request = new Request('https://example.com/en/news?ref=nav');

    await expectRedirect(
      newsLoader({request} as Parameters<typeof newsLoader>[0]),
      '/en/general?ref=nav',
    );
  });

  it('redirects /news/:articleHandle to /general/:articleHandle with a 301', async () => {
    const request = new Request(
      'https://example.com/en/news/reheating-information?ref=footer',
    );

    await expectRedirect(
      newsArticleLoader({
        params: {articleHandle: 'reheating-information'},
        request,
      } as Parameters<typeof newsArticleLoader>[0]),
      '/en/general/reheating-information?ref=footer',
    );
  });
});
