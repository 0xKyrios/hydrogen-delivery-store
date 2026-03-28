import * as Sentry from '@sentry/react-router';

type LogContext = Record<string, unknown>;

const shouldConsoleLog = import.meta.env.DEV;

function addBreadcrumb(
  level: 'info' | 'warning' | 'error',
  message: string,
  context?: LogContext,
) {
  try {
    Sentry.addBreadcrumb({
      category: 'app',
      level,
      message,
      data: context,
    });
  } catch {
    // Sentry may not be initialized in all environments.
  }
}

export const logger = {
  info: (message: string, context?: LogContext) => {
    addBreadcrumb('info', message, context);
    if (!shouldConsoleLog) return;
    if (context) {
      // eslint-disable-next-line no-console
      console.info(`[INFO] ${message}`, context);
    } else {
      // eslint-disable-next-line no-console
      console.info(`[INFO] ${message}`);
    }
  },

  warn: (message: string, context?: LogContext) => {
    addBreadcrumb('warning', message, context);
    if (context) console.warn(`[WARN] ${message}`, context);
    else console.warn(`[WARN] ${message}`);
  },

  error: (message: string, error?: unknown, context?: LogContext) => {
    addBreadcrumb('error', message, context);
    if (error) {
      Sentry.captureException(error, {
        extra: context,
      });
    } else {
      Sentry.captureMessage(message, {
        level: 'error',
        extra: context,
      });
    }

    console.error(`[ERROR] ${message}`, {
      errorMessage: error instanceof Error ? error.message : error,
      errorStack: error instanceof Error ? error.stack : undefined,
      ...context,
    });
  },
};
