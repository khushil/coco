import { z } from 'zod';

const envSchema = z.object({
  // LLM Configuration
  LLM_PROVIDER: z.enum(['claude', 'openai']).default('claude'),
  CLAUDE_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),

  // Server Configuration
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().default('60000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('20'),

  // Logging
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export interface EnvConfig {
  llmProvider: 'claude' | 'openai';
  claudeApiKey?: string;
  openaiApiKey?: string;
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export function loadEnvConfig(): EnvConfig {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.format());
    throw new Error('Invalid environment configuration');
  }

  const env = parsed.data;

  // Validate that appropriate API key is set
  if (env.LLM_PROVIDER === 'claude' && !env.CLAUDE_API_KEY) {
    throw new Error('CLAUDE_API_KEY is required when LLM_PROVIDER is "claude"');
  }
  if (env.LLM_PROVIDER === 'openai' && !env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required when LLM_PROVIDER is "openai"');
  }

  return {
    llmProvider: env.LLM_PROVIDER,
    claudeApiKey: env.CLAUDE_API_KEY,
    openaiApiKey: env.OPENAI_API_KEY,
    port: parseInt(env.PORT, 10),
    nodeEnv: env.NODE_ENV,
    rateLimitWindowMs: parseInt(env.RATE_LIMIT_WINDOW_MS, 10),
    rateLimitMaxRequests: parseInt(env.RATE_LIMIT_MAX_REQUESTS, 10),
    logLevel: env.LOG_LEVEL,
  };
}
