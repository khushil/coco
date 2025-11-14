import { describe, it, expect, beforeEach, jest, afterEach } from '@jest/globals';
import request from 'supertest';
import express, { Express } from 'express';
import { llmRouter } from '../llm.routes';

// Mock LLM service
jest.mock('../../services/ClaudeService');
jest.mock('../../services/OpenAIService');

describe('LLM API Routes', () => {
  let app: Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/llm', llmRouter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/llm/generate', () => {
    it('should generate patterns for creation intent', async () => {
      const mockResponse = {
        patterns: {
          drums: 's("bd hh sd hh").bank("RolandTR808")',
          bass: 'note("c2 ~ f2 g2").s("sawtooth")',
          chords: 'note("<am7 fmaj7>").voicing()',
        },
        metadata: {
          tempo: 90,
          style: 'lo-fi',
          key: 'Am',
          complexity: 'medium',
        },
        explanation: 'Created a chill lo-fi beat',
      };

      // Mock the LLM service response
      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest.fn().mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a chill lo-fi beat',
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(200);

      expect(response.body).toEqual(mockResponse);
    });

    it('should generate patterns for refinement intent', async () => {
      const mockResponse = {
        patterns: {
          drums: 's("bd bd sd bd bd bd sd bd")',
          bass: 'note("c2 ~ f2 g2")',
          chords: 'note("<am7 fmaj7>")',
        },
        metadata: {
          tempo: 120,
          style: 'lo-fi',
          complexity: 'high',
        },
        explanation: 'Increased tempo and complexity',
        affectedTracks: ['drums'],
      };

      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest.fn().mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Make it faster',
          intent: 'refinement',
          currentLoop: {
            id: 'loop-1',
            metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
            tracks: {
              drums: { name: 'drums', pattern: 's("bd ~ sd ~")', muted: false, lastModified: new Date() },
              bass: { name: 'bass', pattern: 'note("c2")', muted: false, lastModified: new Date() },
              chords: { name: 'chords', pattern: 'note("am7")', muted: false, lastModified: new Date() },
            },
            createdAt: new Date(),
            lastModified: new Date(),
          },
          conversationContext: '',
        })
        .expect(200);

      expect(response.body).toEqual(mockResponse);
      expect(response.body.affectedTracks).toEqual(['drums']);
    });

    it('should reject requests without userMessage', async () => {
      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(400);

      expect(response.body.error).toContain('userMessage');
    });

    it('should reject requests without intent', async () => {
      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(400);

      expect(response.body.error).toContain('intent');
    });

    it('should reject requests with invalid intent type', async () => {
      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          intent: 'invalid_intent',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(400);

      expect(response.body.error).toContain('intent');
    });

    it('should reject requests with userMessage exceeding max length', async () => {
      const longMessage = 'a'.repeat(1001); // Exceeds MAX_USER_MESSAGE_LENGTH

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: longMessage,
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(400);

      expect(response.body.error).toContain('too long');
    });

    it('should handle LLM service timeouts', async () => {
      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest
        .fn()
        .mockRejectedValue(new Error('Request timed out'));

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(504);

      expect(response.body.error).toContain('timeout');
    });

    it('should handle LLM service errors', async () => {
      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest
        .fn()
        .mockRejectedValue(new Error('LLM service error'));

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(500);

      expect(response.body.error).toBeDefined();
    });

    it('should respect rate limiting', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest.fn().mockResolvedValue(mockResponse);

      // Make 21 requests (1 over the limit of 20 per minute)
      const requests = Array(21)
        .fill(null)
        .map(() =>
          request(app).post('/api/llm/generate').send({
            userMessage: 'Create a beat',
            intent: 'creation',
            currentLoop: null,
            conversationContext: '',
          })
        );

      const responses = await Promise.all(requests);

      // At least one should be rate limited (429)
      const rateLimited = responses.some((r) => r.status === 429);
      expect(rateLimited).toBe(true);
    });

    it('should validate loop structure when provided', async () => {
      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Make it faster',
          intent: 'refinement',
          currentLoop: {
            // Invalid loop: missing required fields
            id: 'loop-1',
            metadata: { tempo: 100 },
          },
          conversationContext: '',
        })
        .expect(400);

      expect(response.body.error).toContain('loop');
    });

    it('should fallback to OpenAI if Claude fails', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      const { ClaudeService } = require('../../services/ClaudeService');
      const { OpenAIService } = require('../../services/OpenAIService');

      ClaudeService.prototype.generatePattern = jest
        .fn()
        .mockRejectedValue(new Error('Claude service unavailable'));
      OpenAIService.prototype.generatePattern = jest.fn().mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(200);

      expect(response.body).toEqual(mockResponse);
      expect(OpenAIService.prototype.generatePattern).toHaveBeenCalled();
    });

    it('should set appropriate response headers', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      const { ClaudeService } = require('../../services/ClaudeService');
      ClaudeService.prototype.generatePattern = jest.fn().mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/api/llm/generate')
        .send({
          userMessage: 'Create a beat',
          intent: 'creation',
          currentLoop: null,
          conversationContext: '',
        })
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
    });
  });

  describe('GET /api/llm/health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/api/llm/health').expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.provider).toBeDefined();
    });
  });
});
