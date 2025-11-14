import { PatternValidationResult } from '../types/PatternValidation';
import { TrackName } from '../types';
import { MAX_PATTERN_LENGTH, MAX_COMPLEXITY_SCORE } from '../config/constants';

/**
 * PatternValidator
 *
 * Validates Strudel patterns for:
 * - Length constraints
 * - Basic syntax validation (balanced brackets, parens, quotes)
 * - Complexity scoring
 * - Security checks (injection prevention)
 * - Track-specific validation
 */
export class PatternValidator {
  // Dangerous patterns that could lead to code injection
  private readonly UNSAFE_PATTERNS = [
    'eval',
    'Function',
    '__proto__',
    'constructor',
    'prototype',
    'process.',
    'require(',
    'import(',
    'fs.',
    'child_process',
  ];

  /**
   * Validate a Strudel pattern
   */
  validate(pattern: string): PatternValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if pattern is empty or whitespace
    if (!pattern || pattern.trim().length === 0) {
      errors.push('Pattern cannot be empty');
      return { isValid: false, errors, warnings };
    }

    // Check length constraint
    if (pattern.length > MAX_PATTERN_LENGTH) {
      errors.push(`Pattern exceeds maximum length of ${MAX_PATTERN_LENGTH} characters`);
    }

    // Check for unsafe code injection patterns
    const unsafeCheck = this.checkUnsafePatterns(pattern);
    if (unsafeCheck.length > 0) {
      errors.push(...unsafeCheck);
    }

    // Check balanced parentheses
    if (!this.areBalanced(pattern, '(', ')')) {
      errors.push('Unbalanced parentheses detected');
    }

    // Check balanced brackets
    if (!this.areBalanced(pattern, '[', ']')) {
      errors.push('Unbalanced brackets detected');
    }

    // Check balanced quotes
    if (!this.areQuotesBalanced(pattern)) {
      errors.push('Unbalanced quotes detected');
    }

    // Calculate complexity
    const complexity = this.calculateComplexity(pattern);
    if (complexity > MAX_COMPLEXITY_SCORE) {
      errors.push(
        `Pattern complexity (${complexity}) exceeds maximum (${MAX_COMPLEXITY_SCORE})`
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings: warnings.length > 0 ? warnings : undefined,
      complexity,
    };
  }

  /**
   * Validate pattern for a specific track with track-specific rules
   */
  validateTrackPattern(trackName: TrackName, pattern: string): PatternValidationResult {
    const result = this.validate(pattern);

    // Track-specific validation
    if (trackName === 'drums') {
      // Drums should typically use s() for samples
      if (pattern.includes('note(') && !pattern.includes('s(')) {
        result.warnings = result.warnings || [];
        result.warnings.push(
          'Drums typically use s() for samples rather than note(). Consider using s() for drum sounds.'
        );
      }
    }

    if (trackName === 'bass') {
      // Check if bass notes are in reasonable range (C1-C3 typically)
      const noteMatch = pattern.match(/note\("([^"]+)"\)/);
      if (noteMatch) {
        const notes = noteMatch[1];
        if (notes.match(/[cdefgab][4-9]/i)) {
          result.warnings = result.warnings || [];
          result.warnings.push(
            'Bass notes seem high (C4+). Bass typically plays in lower octaves (C1-C3).'
          );
        }
      }
    }

    return result;
  }

  /**
   * Calculate pattern complexity score (0-100)
   *
   * Factors:
   * - Pattern length
   * - Number of method calls
   * - Nesting depth
   * - Use of special operators (*, /, <, >)
   */
  calculateComplexity(pattern: string): number {
    if (!pattern || pattern.trim().length === 0) {
      return 0;
    }

    let score = 0;

    // Length factor (0-25 points)
    const lengthScore = Math.min(25, (pattern.length / MAX_PATTERN_LENGTH) * 25);
    score += lengthScore;

    // Method calls factor (0-30 points)
    const methodCalls = (pattern.match(/\.\w+\(/g) || []).length;
    const methodScore = Math.min(30, methodCalls * 3);
    score += methodScore;

    // Nesting depth factor (0-25 points)
    const maxDepth = this.calculateMaxNestingDepth(pattern);
    const depthScore = Math.min(25, maxDepth * 5);
    score += depthScore;

    // Special operators factor (0-20 points)
    const operators = (pattern.match(/[*\/<>]/g) || []).length;
    const operatorScore = Math.min(20, operators * 2);
    score += operatorScore;

    return Math.min(100, Math.round(score));
  }

  /**
   * Sanitize pattern by removing dangerous code
   */
  sanitize(pattern: string): string {
    let sanitized = pattern.trim();

    // Remove unsafe patterns
    this.UNSAFE_PATTERNS.forEach((unsafePattern) => {
      const regex = new RegExp(unsafePattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      sanitized = sanitized.replace(regex, '');
    });

    return sanitized;
  }

  /**
   * Get human-readable validation summary
   */
  getValidationSummary(result: PatternValidationResult): string {
    if (result.isValid) {
      let summary = `Valid pattern (complexity: ${result.complexity})`;
      if (result.warnings && result.warnings.length > 0) {
        summary += `\nWarnings: ${result.warnings.join('; ')}`;
      }
      return summary;
    } else {
      return `Invalid pattern\nErrors: ${result.errors.join('; ')}`;
    }
  }

  /**
   * Check for unsafe code injection patterns
   */
  private checkUnsafePatterns(pattern: string): string[] {
    const errors: string[] = [];

    this.UNSAFE_PATTERNS.forEach((unsafePattern) => {
      if (pattern.includes(unsafePattern)) {
        errors.push(`Unsafe pattern detected: "${unsafePattern}" is not allowed`);
      }
    });

    return errors;
  }

  /**
   * Check if delimiters are balanced
   */
  private areBalanced(str: string, open: string, close: string): boolean {
    let count = 0;
    for (const char of str) {
      if (char === open) count++;
      if (char === close) count--;
      if (count < 0) return false;
    }
    return count === 0;
  }

  /**
   * Check if quotes are balanced (both single and double)
   */
  private areQuotesBalanced(str: string): boolean {
    let doubleQuoteCount = 0;
    let singleQuoteCount = 0;
    let escaped = false;

    for (let i = 0; i < str.length; i++) {
      const char = str[i];

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === '"') doubleQuoteCount++;
      if (char === "'") singleQuoteCount++;
    }

    return doubleQuoteCount % 2 === 0 && singleQuoteCount % 2 === 0;
  }

  /**
   * Calculate maximum nesting depth
   */
  private calculateMaxNestingDepth(pattern: string): number {
    let maxDepth = 0;
    let currentDepth = 0;

    for (const char of pattern) {
      if (char === '(' || char === '[' || char === '{') {
        currentDepth++;
        maxDepth = Math.max(maxDepth, currentDepth);
      }
      if (char === ')' || char === ']' || char === '}') {
        currentDepth--;
      }
    }

    return maxDepth;
  }
}
