import {describe, it, expect} from 'vitest';
import {shouldDropEvent, sentryBeforeSend} from '~/lib/utils/sentryFilters';

// Use the same type extraction as the source file
type BeforeSendCallback = NonNullable<
  Parameters<typeof import('@sentry/react-router').init>[0]['beforeSend']
>;
type SentryEvent = Parameters<BeforeSendCallback>[0];

describe('sentryFilters', () => {
  describe('shouldDropEvent', () => {
    it('should drop Facebook WebView Java object errors', () => {
      const event = {
        exception: {
          values: [
            {
              value:
                'Error invoking enableButtonsClickedMetaDataLogging: Java object is gone',
            },
          ],
        },
      } as SentryEvent;

      expect(shouldDropEvent(event)).toBe(true);
    });

    it('should drop errors containing only "Java object is gone"', () => {
      const event = {
        exception: {
          values: [
            {
              value: 'Some other error: Java object is gone',
            },
          ],
        },
      } as SentryEvent;

      expect(shouldDropEvent(event)).toBe(true);
    });

    it('should not drop normal errors', () => {
      const event = {
        exception: {
          values: [
            {
              value: 'ReferenceError: foo is not defined',
            },
          ],
        },
      } as SentryEvent;

      expect(shouldDropEvent(event)).toBe(false);
    });

    it('should not drop events without exceptions', () => {
      const event = {} as SentryEvent;

      expect(shouldDropEvent(event)).toBe(false);
    });

    it('should not drop events with empty exception values', () => {
      const event = {
        exception: {
          values: [],
        },
      } as unknown as SentryEvent;

      expect(shouldDropEvent(event)).toBe(false);
    });
  });

  describe('sentryBeforeSend', () => {
    it('should return null for filtered events', () => {
      const event = {
        exception: {
          values: [
            {
              value:
                'Error invoking enableButtonsClickedMetaDataLogging: Java object is gone',
            },
          ],
        },
      } as SentryEvent;

      expect(sentryBeforeSend(event, {} as never)).toBeNull();
    });

    it('should return the event for non-filtered events', () => {
      const event = {
        exception: {
          values: [
            {
              value: 'Normal error',
            },
          ],
        },
      } as SentryEvent;

      expect(sentryBeforeSend(event, {} as never)).toBe(event);
    });
  });
});
