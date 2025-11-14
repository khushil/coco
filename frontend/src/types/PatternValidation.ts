import { z } from 'zod';
import { ValidationErrorType } from './index';

/**
 * PatternValidationResult - outcome of Strudel pattern validation
 */
export interface PatternValidationResult {
  isValid: boolean;                 // Overall validation status
  errors: string[];                 // Validation errors (empty if valid)
  warnings?: string[];              // Optional warnings
  validatedPattern?: string;        // Sanitized/normalized pattern (if valid)
  complexityScore?: number;         // Pattern complexity score (0-100)
}

/**
 * ValidationError - detailed validation error information
 */
export interface ValidationError {
  type: ValidationErrorType;
  message: string;
  position?: number;                // Character position of error
  suggestion?: string;              // Suggested fix
}

/**
 * UserFacingError - error information displayed to users
 */
export interface UserFacingError {
  title: string;
  message: string;
  actionable?: string;              // What user can do to fix
  technical?: string;               // Technical details (dev mode only)
}

// Zod validation schemas

export const PatternValidationResultSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()).optional(),
  validatedPattern: z.string().optional(),
  complexityScore: z.number().min(0).max(100).optional(),
});
