import { LLMRequest, LLMResponse } from '../types';

export abstract class LLMProxyService {
  protected abstract callLLM(request: LLMRequest): Promise<LLMResponse>;

  /**
   * Generate pattern with timeout and retry logic
   */
  async generatePattern(request: LLMRequest): Promise<LLMResponse> {
    return this.withRetry(() => this.withTimeout(() => this.callLLM(request), 30000), 2);
  }

  /**
   * Wrap operation with timeout
   */
  protected async withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs: number
  ): Promise<T> {
    return Promise.race([
      operation(),
      new Promise<T>((_resolve, reject) =>
        setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
      ),
    ]);
  }

  /**
   * Wrap operation with retry logic
   */
  protected async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        console.warn(JSON.stringify({
          level: 'warn',
          timestamp: new Date().toISOString(),
          event: 'llm_retry',
          attempt: attempt + 1,
          maxRetries,
          error: lastError.message,
        }));

        if (attempt < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s...
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError || new Error('Operation failed after retries');
  }
}

