/**
 * LLM client configuration
 */

export interface LLMConfig {
  apiBaseUrl: string;
  timeout: number;                  // Request timeout in ms
  maxRetries: number;               // Max retry attempts
  temperature: number;              // LLM temperature (0-1)
  maxTokens: number;                // Max response tokens
}

export const llmConfig: LLMConfig = {
  apiBaseUrl: '/api/llm',          // Proxy through Vite dev server or Nginx
  timeout: 3000,                   // 3 second timeout (as per spec)
  maxRetries: 2,                   // Max 2 retries (as per spec)
  temperature: 0.7,                // Balanced creativity
  maxTokens: 2000,                 // Enough for pattern + explanation
};
