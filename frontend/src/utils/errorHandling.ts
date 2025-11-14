import { UserFacingError } from '../types/PatternValidation';
import { logger } from './logger';

/**
 * Convert technical error to user-friendly error
 */
export function toUserFacingError(error: Error, context?: Record<string, unknown>): UserFacingError {
  logger.error('error_occurred', context, error);

  // Timeout errors
  if (error.message.includes('timeout') || error.message.includes('timed out')) {
    return {
      title: 'Request Timed Out',
      message: 'The pattern generation took too long. Please try a simpler description.',
      actionable: 'Try describing your loop with fewer details or simpler patterns.',
      technical: import.meta.env.MODE === 'development' ? error.message : undefined,
    };
  }

  // Network errors
  if (error.message.includes('fetch') || error.message.includes('network')) {
    return {
      title: 'Connection Error',
      message: 'Could not connect to the server. Please check your internet connection.',
      actionable: 'Verify your internet connection and try again.',
      technical: import.meta.env.MODE === 'development' ? error.message : undefined,
    };
  }

  // Validation errors
  if (error.message.includes('validation') || error.message.includes('invalid')) {
    return {
      title: 'Invalid Pattern',
      message: 'The generated pattern contains invalid syntax.',
      actionable: 'This is usually a temporary issue. Please try your request again.',
      technical: import.meta.env.MODE === 'development' ? error.message : undefined,
    };
  }

  // Default error
  return {
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Your last working loop has been preserved.',
    actionable: 'Please try your request again, or try a different description.',
    technical: import.meta.env.MODE === 'development' ? error.message : undefined,
  };
}

/**
 * Safe async function execution with error handling
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  fallback: T,
  context?: Record<string, unknown>
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    logger.error('safe_async_error', context, error as Error);
    return fallback;
  }
}

/**
 * Assert value is defined (TypeScript type guard)
 */
export function assertDefined<T>(
  value: T | null | undefined,
  message: string = 'Value is undefined'
): asserts value is T {
  if (value === null || value === undefined) {
    throw new Error(message);
  }
}
