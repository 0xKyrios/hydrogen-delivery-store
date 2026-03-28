/**
 * Sentry error filters - centralized filtering for known infrastructure noise
 * Add new filters here as needed
 */

// Get the Event type from Sentry's beforeSend signature
type BeforeSendCallback = NonNullable<
  Parameters<typeof import('@sentry/react-router').init>[0]['beforeSend']
>;
type SentryEvent = Parameters<BeforeSendCallback>[0];

type ErrorFilter = {
  name: string;
  description: string;
  test: (event: SentryEvent) => boolean;
};

// Define all error filters here
const ERROR_FILTERS: ErrorFilter[] = [
  {
    name: 'facebook_webview_java_object',
    description:
      'Facebook Android WebView internal error - Java object lifecycle issues',
    test: (event) => {
      const errorMessage =
        (event as {exception?: {values?: Array<{value?: string}>}}).exception
          ?.values?.[0]?.value ?? '';
      return (
        errorMessage.includes('enableButtonsClickedMetaDataLogging') ||
        errorMessage.includes('Java object is gone')
      );
    },
  },
  // Add new filters here following the same pattern:
  // {
  //   name: 'filter_name',
  //   description: 'What this filters and why',
  //   test: (event) => boolean,
  // },
];

/**
 * Main filter function - checks all registered filters
 * Returns true if event should be dropped, false if it should be sent
 */
export function shouldDropEvent(event: SentryEvent): boolean {
  for (const filter of ERROR_FILTERS) {
    if (filter.test(event)) {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.debug(
          `[Sentry] Dropped event via filter: ${filter.name} - ${filter.description}`,
        );
      }
      return true;
    }
  }
  return false;
}

/**
 * Sentry beforeSend callback
 * Use this in Sentry.init({ beforeSend: sentryBeforeSend })
 */
export const sentryBeforeSend: BeforeSendCallback = (event) => {
  return shouldDropEvent(event) ? null : event;
};
