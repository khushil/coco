import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { loadEnvConfig } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';
import { llmRouter } from './routes/llm.routes';

// Load environment variables
dotenv.config();

const app = express();
const config = loadEnvConfig();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use(rateLimiter);

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    llmProvider: config.llmProvider,
  });
});

// LLM routes
app.use('/api/llm', llmRouter);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`[INFO] Backend server listening on http://localhost:${PORT}`);
  console.log(`[INFO] LLM Provider: ${config.llmProvider}`);
  console.log(`[INFO] Environment: ${config.nodeEnv}`);
});

export default app;
