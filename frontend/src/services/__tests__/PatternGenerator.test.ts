import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { PatternGenerator } from '../PatternGenerator';
import { Loop } from '../../types/Loop';
import { IntentType } from '../../types';

// Mock fetch
global.fetch = jest.fn();

describe('PatternGenerator', () => {
  let generator: PatternGenerator;

  beforeEach(() => {
    generator = new PatternGenerator();
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create a new PatternGenerator instance', () => {
      expect(generator).toBeInstanceOf(PatternGenerator);
    });
  });

  describe('generateFromDescription', () => {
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
        explanation: 'Created a chill lo-fi beat with soft drums and jazzy chords',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await generator.generateFromDescription(
        'Create a chill lo-fi beat',
        'creation',
        null
      );

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.patterns).toEqual(mockResponse.patterns);
        expect(result.value.metadata).toEqual(mockResponse.metadata);
        expect(result.value.explanation).toBe(mockResponse.explanation);
      }
    });

    it('should generate patterns for refinement intent with existing loop', async () => {
      const existingLoop: Loop = {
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
      };

      const mockResponse = {
        patterns: {
          drums: 's("bd bd sd bd bd bd sd bd")', // More complex
          bass: 'note("c2 ~ f2 g2")',
          chords: 'note("<am7 fmaj7>")',
        },
        metadata: {
          tempo: 120, // Faster
          style: 'lo-fi',
          complexity: 'high',
        },
        explanation: 'Increased tempo to 120 BPM and made drums more complex',
        affectedTracks: ['drums'],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await generator.generateFromDescription(
        'Make it faster and more complex',
        'refinement',
        existingLoop
      );

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.patterns).toEqual(mockResponse.patterns);
        expect(result.value.metadata.tempo).toBe(120);
        expect(result.value.affectedTracks).toEqual(['drums']);
      }

      // Verify that fetch was called with existing loop context
      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('c2'),
        })
      );
    });

    it('should include conversation context in request', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const conversationContext = 'Previous: Create a beat\nAssistant: Created a lo-fi beat';

      await generator.generateFromDescription(
        'Make it more jazzy',
        'refinement',
        null,
        conversationContext
      );

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.conversationContext).toBe(conversationContext);
    });

    it('should handle API timeout errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Request timed out'));

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('timed out');
      }
    });

    it('should handle API network errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Network error');
      }
    });

    it('should handle non-200 HTTP responses', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('500');
      }
    });

    it('should handle rate limit errors (429)', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests',
      });

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('rate limit');
      }
    });

    it('should handle malformed API responses', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ invalid: 'response' }), // Missing required fields
      });

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Invalid response');
      }
    });

    it('should validate generated patterns before returning', async () => {
      const mockResponse = {
        patterns: {
          drums: '', // Invalid: empty pattern
          bass: 'note("c2")',
          chords: 'note("am7")',
        },
        metadata: {
          tempo: 100,
          style: 'lo-fi',
          complexity: 'medium',
        },
        explanation: 'Created pattern',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('validation');
      }
    });

    it('should retry on transient failures', async () => {
      // First call fails, second succeeds
      (global.fetch as jest.Mock)
        .mockRejectedValueOnce(new Error('Temporary network error'))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
            metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
            explanation: 'Created pattern',
          }),
        });

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(true);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should respect max retry limit', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Persistent error'));

      const result = await generator.generateFromDescription(
        'Create a beat',
        'creation',
        null
      );

      expect(result.success).toBe(false);
      // Should try initial + 2 retries = 3 total
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('should include user description in API request', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const description = 'Create a funky disco beat with synth bass';

      await generator.generateFromDescription(description, 'creation', null);

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.userMessage).toBe(description);
    });

    it('should include intent type in API request', async () => {
      const mockResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      await generator.generateFromDescription('Create a beat', 'creation', null);

      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.intent).toBe('creation');
    });
  });

  describe('parseResponse', () => {
    it('should parse valid LLM response', () => {
      const rawResponse = {
        patterns: {
          drums: 's("bd hh sd hh")',
          bass: 'note("c2")',
          chords: 'note("am7")',
        },
        metadata: {
          tempo: 100,
          style: 'lo-fi',
          complexity: 'medium',
        },
        explanation: 'Created a chill lo-fi beat',
      };

      const result = generator.parseResponse(rawResponse);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.patterns).toEqual(rawResponse.patterns);
        expect(result.value.metadata).toEqual(rawResponse.metadata);
        expect(result.value.explanation).toBe(rawResponse.explanation);
      }
    });

    it('should handle missing optional fields', () => {
      const rawResponse = {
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
        // affectedTracks is optional
      };

      const result = generator.parseResponse(rawResponse);
      expect(result.success).toBe(true);
    });

    it('should reject response missing patterns', () => {
      const rawResponse = {
        metadata: { tempo: 100, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      const result = generator.parseResponse(rawResponse);
      expect(result.success).toBe(false);
    });

    it('should reject response missing metadata', () => {
      const rawResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        explanation: 'Created pattern',
      };

      const result = generator.parseResponse(rawResponse);
      expect(result.success).toBe(false);
    });

    it('should reject response with invalid tempo', () => {
      const rawResponse = {
        patterns: { drums: 's("bd")', bass: 'note("c2")', chords: 'note("am7")' },
        metadata: { tempo: 'fast' as any, style: 'lo-fi', complexity: 'medium' },
        explanation: 'Created pattern',
      };

      const result = generator.parseResponse(rawResponse);
      expect(result.success).toBe(false);
    });
  });
});
