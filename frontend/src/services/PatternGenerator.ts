import { Loop, LoopMetadata } from '../types/Loop';
import { IntentType, Result, TrackName } from '../types';
import { withRetry, withTimeout } from '../utils/retry';
import { logger } from '../utils/logger';
import { llmConfig } from '../config/llmConfig';
import { PatternValidator } from '../utils/PatternValidator';

/**
 * LLM Response from backend API
 */
export interface LLMPatternResponse {
  patterns: Record<TrackName, string>;
  metadata: LoopMetadata;
  explanation: string;
  affectedTracks?: TrackName[];
}

/**
 * PatternGenerator
 *
 * Generates Strudel patterns using LLM:
 * - Sends requests to backend LLM API
 * - Handles timeout and retry logic
 * - Validates generated patterns
 * - Parses LLM responses
 */
export class PatternGenerator {
  private validator: PatternValidator;

  constructor() {
    this.validator = new PatternValidator();
  }

  /**
   * Generate patterns from natural language description
   */
  async generateFromDescription(
    description: string,
    intent: IntentType,
    currentLoop: Loop | null,
    conversationContext?: string
  ): Promise<Result<LLMPatternResponse, Error>> {
    try {
      const response = await withRetry(
        () =>
          withTimeout(
            () =>
              this.callLLMAPI(description, intent, currentLoop, conversationContext),
            llmConfig.timeout
          ),
        llmConfig.maxRetries
      );

      // Parse and validate response
      const parseResult = this.parseResponse(response);
      if (!parseResult.success) {
        return parseResult;
      }

      // Validate all patterns
      const validationResult = this.validatePatterns(parseResult.value.patterns);
      if (!validationResult.success) {
        return validationResult;
      }

      logger.info('pattern_generated_successfully', {
        intent,
        affectedTracks: parseResult.value.affectedTracks,
      });

      return parseResult;
    } catch (error) {
      logger.error('pattern_generation_failed', { description, intent }, error as Error);

      // Convert to Result type
      return {
        success: false,
        error: error as Error,
      };
    }
  }

  /**
   * Call backend LLM API
   */
  private async callLLMAPI(
    userMessage: string,
    intent: IntentType,
    currentLoop: Loop | null,
    conversationContext?: string
  ): Promise<any> {
    const requestBody = {
      userMessage,
      intent,
      currentLoop,
      conversationContext: conversationContext || '',
    };

    const response = await fetch(`${llmConfig.apiBaseUrl}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Parse LLM response
   */
  parseResponse(rawResponse: any): Result<LLMPatternResponse, Error> {
    try {
      // Validate required fields
      if (!rawResponse.patterns) {
        return {
          success: false,
          error: new Error('Invalid response: missing patterns'),
        };
      }

      if (!rawResponse.metadata) {
        return {
          success: false,
          error: new Error('Invalid response: missing metadata'),
        };
      }

      if (!rawResponse.explanation) {
        return {
          success: false,
          error: new Error('Invalid response: missing explanation'),
        };
      }

      // Validate patterns object has all tracks
      const requiredTracks: TrackName[] = ['drums', 'bass', 'chords'];
      for (const track of requiredTracks) {
        if (!rawResponse.patterns[track]) {
          return {
            success: false,
            error: new Error(`Invalid response: missing pattern for ${track}`),
          };
        }
      }

      // Validate metadata fields
      if (typeof rawResponse.metadata.tempo !== 'number') {
        return {
          success: false,
          error: new Error('Invalid response: tempo must be a number'),
        };
      }

      if (typeof rawResponse.metadata.style !== 'string') {
        return {
          success: false,
          error: new Error('Invalid response: style must be a string'),
        };
      }

      const result: LLMPatternResponse = {
        patterns: rawResponse.patterns,
        metadata: rawResponse.metadata,
        explanation: rawResponse.explanation,
        affectedTracks: rawResponse.affectedTracks,
      };

      return { success: true, value: result };
    } catch (error) {
      return {
        success: false,
        error: new Error(`Failed to parse response: ${(error as Error).message}`),
      };
    }
  }

  /**
   * Validate all patterns
   */
  private validatePatterns(
    patterns: Record<TrackName, string>
  ): Result<void, Error> {
    const tracks: TrackName[] = ['drums', 'bass', 'chords'];

    for (const track of tracks) {
      const pattern = patterns[track];
      const validationResult = this.validator.validateTrackPattern(track, pattern);

      if (!validationResult.isValid) {
        logger.warn('pattern_validation_failed', {
          track,
          errors: validationResult.errors,
        });

        return {
          success: false,
          error: new Error(
            `Pattern validation failed for ${track}: ${validationResult.errors.join(', ')}`
          ),
        };
      }

      // Log warnings but don't fail
      if (validationResult.warnings && validationResult.warnings.length > 0) {
        logger.warn('pattern_validation_warnings', {
          track,
          warnings: validationResult.warnings,
        });
      }
    }

    return { success: true, value: undefined };
  }
}
