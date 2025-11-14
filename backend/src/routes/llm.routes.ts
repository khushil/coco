import { Router, Request, Response } from 'express';
import { ClaudeService } from '../services/ClaudeService';
import { OpenAIService } from '../services/OpenAIService';
import { LLMRequest } from '../types';
import { loadEnvConfig } from '../config/env';
import { z } from 'zod';

const router = Router();
const config = loadEnvConfig();

// Request validation schema
const llmRequestSchema = z.object({
  userMessage: z.string().min(1).max(1000),
  intent: z.enum(['creation', 'refinement', 'question', 'control']),
  currentLoop: z.any().nullable(),
  conversationContext: z.string(),
});

/**
 * POST /api/llm/generate
 * Generate Strudel patterns from user description
 */
router.post('/generate', async (req: Request, res: Response) => {
  try {
    // Validate request
    const validationResult = llmRequestSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Invalid request: ' + validationResult.error.errors[0].message,
      });
    }

    const llmRequest: LLMRequest = validationResult.data;

    // Try primary LLM service (Claude)
    let llmService;
    let usedFallback = false;

    try {
      if (config.llmProvider === 'claude' && config.claudeApiKey) {
        llmService = new ClaudeService(config.claudeApiKey);
      } else if (config.openaiApiKey) {
        llmService = new OpenAIService(config.openaiApiKey);
        usedFallback = true;
      } else {
        return res.status(500).json({
          error: 'No LLM API key configured',
        });
      }

      const response = await llmService.generatePattern(llmRequest);

      // Log successful generation
      console.log(
        JSON.stringify({
          level: 'info',
          timestamp: new Date().toISOString(),
          event: 'pattern_generated',
          intent: llmRequest.intent,
          usedFallback,
        })
      );

      return res.json(response);
    } catch (primaryError) {
      // If primary fails and we haven't tried fallback, try it
      if (!usedFallback && config.openaiApiKey) {
        console.log(
          JSON.stringify({
            level: 'warn',
            timestamp: new Date().toISOString(),
            event: 'llm_fallback',
            primaryError: (primaryError as Error).message,
          })
        );

        llmService = new OpenAIService(config.openaiApiKey);
        const response = await llmService.generatePattern(llmRequest);

        return res.json(response);
      }

      throw primaryError;
    }
  } catch (error) {
    const err = error as Error;

    console.error(
      JSON.stringify({
        level: 'error',
        timestamp: new Date().toISOString(),
        event: 'pattern_generation_failed',
        error: err.message,
        stack: err.stack,
      })
    );

    // Handle specific error types
    if (err.message.includes('timeout') || err.message.includes('timed out')) {
      return res.status(504).json({
        error: 'Request timeout: Pattern generation took too long',
      });
    }

    if (err.message.includes('rate limit')) {
      return res.status(429).json({
        error: 'Rate limit exceeded. Please wait a moment and try again.',
      });
    }

    return res.status(500).json({
      error: 'Failed to generate pattern: ' + err.message,
    });
  }
});

/**
 * GET /api/llm/health
 * Health check endpoint
 */
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    provider: config.llmProvider,
    timestamp: new Date().toISOString(),
  });
});

export const llmRouter = router;
