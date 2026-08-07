/**
 * Error Utilities
 *
 * Centralized error handling and formatting for the application.
 */

/**
 * Application-wide error type
 */
export class AppError extends Error {
  constructor(
    message: string,
    public code: string = "UNKNOWN_ERROR",
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AppError";
  }
}

/**
 * Error codes for common scenarios
 */
export const ErrorCode = {
  // Backend errors
  BACKEND_UNREACHABLE: "BACKEND_UNREACHABLE",
  BACKEND_NOT_READY: "BACKEND_NOT_READY",
  COMMAND_FAILED: "COMMAND_FAILED",

  // API errors
  API_ERROR: "API_ERROR",
  TIMEOUT: "TIMEOUT",
  NETWORK_ERROR: "NETWORK_ERROR",

  // UI errors
  INVALID_INPUT: "INVALID_INPUT",
  MISSING_DATA: "MISSING_DATA",

  // Generic
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

/**
 * Format an error for display to users
 */
export function formatError(error: unknown): {
  title: string;
  message: string;
  details?: string;
} {
  if (error instanceof AppError) {
    return {
      title: "Application Error",
      message: error.message,
      details: error.code,
    };
  }

  if (error instanceof Error) {
    return {
      title: "Error",
      message: error.message,
    };
  }

  if (typeof error === "string") {
    return {
      title: "Error",
      message: error,
    };
  }

  return {
    title: "Unknown Error",
    message: "An unexpected error occurred",
  };
}

/**
 * Handle errors and optionally notify user
 */
export function handleError(
  error: unknown,
  context: string = "Unknown context",
  _options: { notify?: boolean; retry?: () => void } = {}
) {
  const formatted = formatError(error);

  // Log to console in development
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error);
  }

  return formatted;
}

/**
 * Assert a condition, throw AppError if false
 */
export function assert(
  condition: unknown,
  message: string,
  code: string = ErrorCode.INVALID_INPUT
): asserts condition {
  if (!condition) {
    throw new AppError(message, code);
  }
}

/**
 * Try-catch wrapper for async operations
 */
export async function tryAsync<T>(
  fn: () => Promise<T>,
  context: string = "Async operation"
): Promise<{ data: T | null; error: Error | null }> {
  try {
    const data = await fn();
    return { data, error: null };
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error(`[${context}]`, err);
    return { data: null, error: err };
  }
}
