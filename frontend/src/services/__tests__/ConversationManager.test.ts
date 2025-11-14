import { describe, it, expect, beforeEach } from '@jest/globals';
import { ConversationManager } from '../ConversationManager';
import { ConversationTurn } from '../../types/ConversationTurn';
import { MAX_CONVERSATION_HISTORY } from '../../config/constants';

describe('ConversationManager', () => {
  let manager: ConversationManager;

  beforeEach(() => {
    manager = new ConversationManager();
  });

  describe('initialization', () => {
    it('should initialize with empty conversation history', () => {
      const history = manager.getHistory();
      expect(history).toEqual([]);
    });
  });

  describe('addTurn', () => {
    it('should add a turn to conversation history', () => {
      const turn: ConversationTurn = {
        id: 'turn-1',
        timestamp: new Date(),
        userMessage: 'Create a chill lo-fi beat',
        assistantResponse: 'Created a chill lo-fi loop with drums, bass, and chords',
        intent: 'creation',
        affectedTracks: ['drums', 'bass', 'chords'],
        success: true,
      };

      manager.addTurn(turn);
      const history = manager.getHistory();

      expect(history).toHaveLength(1);
      expect(history[0]).toEqual(turn);
    });

    it('should add multiple turns in order', () => {
      const turn1: ConversationTurn = {
        id: 'turn-1',
        timestamp: new Date(),
        userMessage: 'Create a beat',
        assistantResponse: 'Created beat',
        intent: 'creation',
        affectedTracks: ['drums'],
        success: true,
      };

      const turn2: ConversationTurn = {
        id: 'turn-2',
        timestamp: new Date(),
        userMessage: 'Make it faster',
        assistantResponse: 'Increased tempo',
        intent: 'refinement',
        affectedTracks: ['drums', 'bass', 'chords'],
        success: true,
      };

      manager.addTurn(turn1);
      manager.addTurn(turn2);

      const history = manager.getHistory();
      expect(history).toHaveLength(2);
      expect(history[0].id).toBe('turn-1');
      expect(history[1].id).toBe('turn-2');
    });

    it('should limit history to MAX_CONVERSATION_HISTORY turns', () => {
      // Add more than MAX_CONVERSATION_HISTORY turns
      for (let i = 0; i < MAX_CONVERSATION_HISTORY + 5; i++) {
        const turn: ConversationTurn = {
          id: `turn-${i}`,
          timestamp: new Date(),
          userMessage: `Message ${i}`,
          assistantResponse: `Response ${i}`,
          intent: 'creation',
          affectedTracks: ['drums'],
          success: true,
        };
        manager.addTurn(turn);
      }

      const history = manager.getHistory();
      expect(history).toHaveLength(MAX_CONVERSATION_HISTORY);

      // Should keep the most recent turns
      expect(history[0].id).toBe(`turn-5`);
      expect(history[history.length - 1].id).toBe(`turn-${MAX_CONVERSATION_HISTORY + 4}`);
    });
  });

  describe('classifyIntent', () => {
    it('should classify creation intents', () => {
      expect(manager.classifyIntent('create a chill lo-fi beat')).toBe('creation');
      expect(manager.classifyIntent('generate a drum pattern')).toBe('creation');
      expect(manager.classifyIntent('make a techno loop')).toBe('creation');
      expect(manager.classifyIntent('new beat')).toBe('creation');
    });

    it('should classify refinement intents', () => {
      expect(manager.classifyIntent('make it faster')).toBe('refinement');
      expect(manager.classifyIntent('change the bass pattern')).toBe('refinement');
      expect(manager.classifyIntent('add more complexity')).toBe('refinement');
      expect(manager.classifyIntent('simplify the drums')).toBe('refinement');
      expect(manager.classifyIntent('adjust tempo to 120')).toBe('refinement');
    });

    it('should classify question intents', () => {
      expect(manager.classifyIntent('what tempo is this?')).toBe('question');
      expect(manager.classifyIntent('how does this work?')).toBe('question');
      expect(manager.classifyIntent('what can you do?')).toBe('question');
      expect(manager.classifyIntent('explain the bass pattern')).toBe('question');
    });

    it('should classify control intents', () => {
      expect(manager.classifyIntent('play')).toBe('control');
      expect(manager.classifyIntent('stop')).toBe('control');
      expect(manager.classifyIntent('pause')).toBe('control');
      expect(manager.classifyIntent('mute drums')).toBe('control');
      expect(manager.classifyIntent('unmute bass')).toBe('control');
    });

    it('should default to question for ambiguous input', () => {
      expect(manager.classifyIntent('')).toBe('question');
      expect(manager.classifyIntent('hello')).toBe('question');
      expect(manager.classifyIntent('hmm')).toBe('question');
    });
  });

  describe('buildContext', () => {
    it('should build context with no history', () => {
      const context = manager.buildContext('Create a beat', null);

      expect(context).toContain('Create a beat');
      expect(context).toContain('No previous conversation');
    });

    it('should build context with recent history', () => {
      const turn1: ConversationTurn = {
        id: 'turn-1',
        timestamp: new Date(),
        userMessage: 'Create a beat',
        assistantResponse: 'Created beat',
        intent: 'creation',
        affectedTracks: ['drums'],
        success: true,
      };

      manager.addTurn(turn1);
      const context = manager.buildContext('Make it faster', null);

      expect(context).toContain('Create a beat');
      expect(context).toContain('Created beat');
      expect(context).toContain('Make it faster');
    });

    it('should include current loop state in context', () => {
      const mockLoop = {
        id: 'loop-1',
        metadata: {
          tempo: 100,
          style: 'lo-fi',
          complexity: 'medium' as const,
        },
        tracks: {
          drums: {
            name: 'drums' as const,
            pattern: 's("bd ~ sd ~")',
            muted: false,
            lastModified: new Date(),
          },
          bass: {
            name: 'bass' as const,
            pattern: 'note("c2")',
            muted: false,
            lastModified: new Date(),
          },
          chords: {
            name: 'chords' as const,
            pattern: 'note("am7")',
            muted: false,
            lastModified: new Date(),
          },
        },
        createdAt: new Date(),
        lastModified: new Date(),
      };

      const context = manager.buildContext('Make it faster', mockLoop);

      expect(context).toContain('Current loop state');
      expect(context).toContain('tempo: 100');
      expect(context).toContain('style: lo-fi');
    });

    it('should limit context to recent turns for token efficiency', () => {
      // Add many turns
      for (let i = 0; i < 15; i++) {
        const turn: ConversationTurn = {
          id: `turn-${i}`,
          timestamp: new Date(),
          userMessage: `Message ${i}`,
          assistantResponse: `Response ${i}`,
          intent: 'creation',
          affectedTracks: ['drums'],
          success: true,
        };
        manager.addTurn(turn);
      }

      const context = manager.buildContext('Latest message', null);

      // Should include recent turns but not all 15
      // Typically last 5-7 turns to stay within token limits
      const messageCount = (context.match(/Message \d+/g) || []).length;
      expect(messageCount).toBeLessThanOrEqual(7);
      expect(messageCount).toBeGreaterThan(0);
    });
  });

  describe('clearHistory', () => {
    it('should clear all conversation history', () => {
      const turn: ConversationTurn = {
        id: 'turn-1',
        timestamp: new Date(),
        userMessage: 'Create a beat',
        assistantResponse: 'Created beat',
        intent: 'creation',
        affectedTracks: ['drums'],
        success: true,
      };

      manager.addTurn(turn);
      expect(manager.getHistory()).toHaveLength(1);

      manager.clearHistory();
      expect(manager.getHistory()).toHaveLength(0);
    });
  });

  describe('getLastTurn', () => {
    it('should return null when history is empty', () => {
      expect(manager.getLastTurn()).toBeNull();
    });

    it('should return the most recent turn', () => {
      const turn1: ConversationTurn = {
        id: 'turn-1',
        timestamp: new Date(),
        userMessage: 'First message',
        assistantResponse: 'First response',
        intent: 'creation',
        affectedTracks: ['drums'],
        success: true,
      };

      const turn2: ConversationTurn = {
        id: 'turn-2',
        timestamp: new Date(),
        userMessage: 'Second message',
        assistantResponse: 'Second response',
        intent: 'refinement',
        affectedTracks: ['bass'],
        success: true,
      };

      manager.addTurn(turn1);
      manager.addTurn(turn2);

      const lastTurn = manager.getLastTurn();
      expect(lastTurn).toEqual(turn2);
    });
  });
});
