type LogContext = Record<string, unknown>;

export const logger = {
  info: (message: string, context?: LogContext) => {
    // eslint-disable-next-line no-console
    if (context) console.info(`[INFO] ${message}`, JSON.stringify(context));
    // eslint-disable-next-line no-console
    else console.info(`[INFO] ${message}`);
  },

  warn: (message: string, context?: LogContext) => {
    if (context) console.warn(`[WARN] ${message}`, JSON.stringify(context));
    else console.warn(`[WARN] ${message}`);
  },

  error: (message: string, error?: Error | unknown, context?: LogContext) => {
    console.error(`[ERROR] ${message}`, {
      errorMessage: error instanceof Error ? error.message : error,
      errorStack: error instanceof Error ? error.stack : undefined,
      ...context,
    });
  },

  dataWarning: (message: string, context?: LogContext) => {
    if (context)
      console.warn(`[DATA_WARNING] ${message}`, JSON.stringify(context));
    else console.warn(`[DATA_WARNING] ${message}`);
  },
};
