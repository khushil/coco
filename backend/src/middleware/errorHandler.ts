import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: string;
    timestamp: string;
  };
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error with context
  console.error(JSON.stringify({
    level: 'error',
    timestamp: new Date().toISOString(),
    event: 'request_error',
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
  }));

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const response: ErrorResponse = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: JSON.stringify(err.errors),
        timestamp: new Date().toISOString(),
      },
    };
    res.status(400).json(response);
    return;
  }

  // Handle timeout errors
  if (err.message.includes('timeout') || err.message.includes('ETIMEDOUT')) {
    const response: ErrorResponse = {
      error: {
        code: 'TIMEOUT_ERROR',
        message: 'Request timed out. Please try again.',
        timestamp: new Date().toISOString(),
      },
    };
    res.status(504).json(response);
    return;
  }

  // Default error response
  const response: ErrorResponse = {
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production'
        ? 'An internal error occurred'
        : err.message,
      details: process.env.NODE_ENV === 'production' ? undefined : err.stack,
      timestamp: new Date().toISOString(),
    },
  };

  res.status(500).json(response);
}
