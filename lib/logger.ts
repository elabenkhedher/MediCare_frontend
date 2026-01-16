import { NextResponse } from 'next/server';

// Logger configuration
const logger = {
  info: (message: string, context?: Record<string, any>) => {
    console.log(`[INFO] ${message}`, context || '');
  },
  error: (message: string, error?: Error, context?: Record<string, any>) => {
    console.error(`[ERROR] ${message}`, error || '', context || '');
  },
  warn: (message: string, context?: Record<string, any>) => {
    console.warn(`[WARN] ${message}`, context || '');
  },
  debug: (message: string, context?: Record<string, any>) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, context || '');
    }
  },
};

// Middleware for logging API requests
export function withLogging(handler: (request: Request) => Promise<Response>) {
  return async function (request: Request) {
    const start = Date.now();
    const url = request.url;
    const method = request.method;

    logger.info(`Incoming request: ${method} ${url}`);

    try {
      const response = await handler(request);
      const duration = Date.now() - start;

      logger.info(`Request completed: ${method} ${url} - ${response.status} (${duration}ms)`);

      return response;
    } catch (error) {
      const duration = Date.now() - start;
      logger.error(`Request failed: ${method} ${url} (${duration}ms)`, error as Error);

      return NextResponse.json(
        { error: 'Internal Server Error' },
        { status: 500 }
      );
    }
  };
}

// Error tracking middleware
export function trackError(error: Error, context?: Record<string, any>) {
  logger.error('Tracked error:', error, context);
  
  // In production, you might want to send this to an error tracking service
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error);
    console.error('Error tracked in production:', error.message);
  }
}

export default logger;