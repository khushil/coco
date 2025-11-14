import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { ClaudeService } from '../ClaudeService';
import { LLMRequest, LLMResponse } from '../llmProxy';

// Mock fetch
global.fetch = jest.fn();

describe('ClaudeService', () => {
  let service: ClaudeService;
  const mockApiKey = 'test-api-key';

  beforeEach(() => {
    service = new ClaudeService(mockApiKey);
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create a new ClaudeService instance', () => {
      expect(service).toBeInstanceOf(ClaudeService);
    });

    it('should throw error if API key is missing', () => {
      expect(() => new ClaudeService('')).toThrow('API key is required');
    });
  });

  describe('generatePattern', () => {
    it('should generate pattern from user message for creation intent', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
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
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 150,
          output_tokens: 200,
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Create a chill lo-fi beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      const response = await service.generatePattern(request);

      expect(response.patterns).toBeDefined();
      expect(response.patterns.drums).toBe('s("bd hh sd hh").bank("RolandTR808")');
      expect(response.metadata.tempo).toBe(90);
      expect(response.explanation).toBe('Created a chill lo-fi beat');
    });

    it('should include current loop context for refinement intent', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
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
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 250,
          output_tokens: 220,
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Make it faster',
        intent: 'refinement',
        currentLoop: {
          id: 'loop-1',
          metadata: {
            tempo: 100,
            style: 'lo-fi',
            complexity: 'medium',
          },
          tracks: {
            drums: {
              name: 'drums',
              pattern: 's("bd ~ sd ~")',
              muted: false,
              lastModified: new Date(),
            },
            bass: {
              name: 'bass',
              pattern: 'note("c2")',
              muted: false,
              lastModified: new Date(),
            },
            chords: {
              name: 'chords',
              pattern: 'note("am7")',
              muted: false,
              lastModified: new Date(),
            },
          },
          createdAt: new Date(),
          lastModified: new Date(),
        },
        conversationContext: '',
      };

      const response = await service.generatePattern(request);

      expect(response.patterns.drums).toBe('s("bd bd sd bd bd bd sd bd")');
      expect(response.metadata.tempo).toBe(120);
      expect(response.affectedTracks).toEqual(['drums']);

      // Verify fetch was called with current loop in prompt
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      const promptContent = requestBody.messages[0].content;

      expect(promptContent).toContain('Current loop');
      expect(promptContent).toContain('tempo: 100');
    });

    it('should handle API timeout', async () => {
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), 100)
          )
      );

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await expect(service.generatePattern(request)).rejects.toThrow('timeout');
    });

    it('should retry on transient failures', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              patterns: {
                drums: 's("bd")',
                bass: 'note("c2")',
                chords: 'note("am7")',
              },
              metadata: {
                tempo: 100,
                style: 'lo-fi',
                complexity: 'medium',
              },
              explanation: 'Created pattern',
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: { input_tokens: 100, output_tokens: 150 },
      };

      // First call fails, second succeeds
      (global.fetch as jest.Mock)
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockClaudeResponse,
        });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      const response = await service.generatePattern(request);

      expect(response.patterns).toBeDefined();
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should respect max retry limit', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Persistent error'));

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await expect(service.generatePattern(request)).rejects.toThrow();
      expect(global.fetch).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it('should handle rate limit errors (429)', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests',
        json: async () => ({
          error: {
            type: 'rate_limit_error',
            message: 'Rate limit exceeded',
          },
        }),
      });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await expect(service.generatePattern(request)).rejects.toThrow('rate limit');
    });

    it('should handle malformed Claude responses', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: 'Not valid JSON',
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: { input_tokens: 100, output_tokens: 50 },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await expect(service.generatePattern(request)).rejects.toThrow('parse');
    });

    it('should set correct headers for Claude API', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
              metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
              explanation: 'Created pattern',
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: { input_tokens: 100, output_tokens: 150 },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await service.generatePattern(request);

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const headers = fetchCall[1].headers;

      expect(headers['x-api-key']).toBe(mockApiKey);
      expect(headers['anthropic-version']).toBe('2023-06-01');
      expect(headers['content-type']).toBe('application/json');
    });

    it('should use Claude 3.5 Sonnet model', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
              metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
              explanation: 'Created pattern',
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: { input_tokens: 100, output_tokens: 150 },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await service.generatePattern(request);

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.model).toBe('claude-3-5-sonnet-20241022');
    });

    it('should set max_tokens parameter', async () => {
      const mockClaudeResponse = {
        id: 'msg_123',
        type: 'message',
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
              metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
              explanation: 'Created pattern',
            }),
          },
        ],
        model: 'claude-3-5-sonnet-20241022',
        stop_reason: 'end_turn',
        usage: { input_tokens: 100, output_tokens: 150 },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockClaudeResponse,
      });

      const request: LLMRequest = {
        userMessage: 'Create a beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      await service.generatePattern(request);

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.max_tokens).toBe(2000);
    });
  });

  describe('buildPrompt', () => {
    it('should build system prompt with Strudel documentation', () => {
      const prompt = service.buildSystemPrompt();

      expect(prompt).toContain('Strudel');
      expect(prompt).toContain('pattern');
      expect(prompt).toContain('JSON');
    });

    it('should build user prompt for creation intent', () => {
      const request: LLMRequest = {
        userMessage: 'Create a chill lo-fi beat',
        intent: 'creation',
        currentLoop: null,
        conversationContext: '',
      };

      const prompt = service.buildUserPrompt(request);

      expect(prompt).toContain('Create a chill lo-fi beat');
      expect(prompt).toContain('creation');
      expect(prompt).not.toContain('Current loop');
    });

    it('should build user prompt for refinement intent with loop context', () => {
      const request: LLMRequest = {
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
      };

      const prompt = service.buildUserPrompt(request);

      expect(prompt).toContain('Make it faster');
      expect(prompt).toContain('Current loop');
      expect(prompt).toContain('tempo: 100');
      expect(prompt).toContain('bd ~ sd ~');
    });

    it('should include conversation context when provided', () => {
      const request: LLMRequest = {
        userMessage: 'Make it more jazzy',
        intent: 'refinement',
        currentLoop: null,
        conversationContext: 'User: Create a beat\nAssistant: Created a lo-fi beat',
      };

      const prompt = service.buildUserPrompt(request);

      expect(prompt).toContain('User: Create a beat');
      expect(prompt).toContain('Assistant: Created a lo-fi beat');
    });
  });
});
