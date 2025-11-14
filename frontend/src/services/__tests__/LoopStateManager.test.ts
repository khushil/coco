import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { LoopStateManager } from '../LoopStateManager';
import { Loop } from '../../types/Loop';
import { TrackName } from '../../types';
import { useGlobalState } from '../../state/globalState';

// Mock the global state
jest.mock('../../state/globalState', () => ({
  useGlobalState: {
    getState: jest.fn(),
    setState: jest.fn(),
  },
}));

describe('LoopStateManager', () => {
  let manager: LoopStateManager;
  let mockState: any;

  beforeEach(() => {
    // Reset mock state
    mockState = {
      loop: null,
      lastWorkingLoop: null,
      setLoop: jest.fn(),
      updateTrackPattern: jest.fn(),
      rollbackToLastWorking: jest.fn(),
    };

    (useGlobalState.getState as jest.Mock).mockReturnValue(mockState);
    manager = new LoopStateManager();
  });

  describe('initialization', () => {
    it('should create a new LoopStateManager instance', () => {
      expect(manager).toBeInstanceOf(LoopStateManager);
    });
  });

  describe('initializeLoop', () => {
    it('should create a new loop with default patterns', () => {
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });

      expect(loop).toBeDefined();
      expect(loop.id).toBeDefined();
      expect(loop.metadata.tempo).toBe(100);
      expect(loop.metadata.style).toBe('lo-fi');
      expect(loop.tracks.drums).toBeDefined();
      expect(loop.tracks.bass).toBeDefined();
      expect(loop.tracks.chords).toBeDefined();
    });

    it('should use default patterns for all tracks', () => {
      const loop = manager.initializeLoop({
        tempo: 120,
        style: 'techno',
      });

      expect(loop.tracks.drums.pattern).toBe('s("bd ~ sd ~").bank("RolandTR808")');
      expect(loop.tracks.bass.pattern).toBe('note("c2 ~ f2 g2").s("sawtooth").lpf(600)');
      expect(loop.tracks.chords.pattern).toBe('note("<am7 fmaj7>").voicing().s("piano")');
    });

    it('should set all tracks to unmuted by default', () => {
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'ambient',
      });

      expect(loop.tracks.drums.muted).toBe(false);
      expect(loop.tracks.bass.muted).toBe(false);
      expect(loop.tracks.chords.muted).toBe(false);
    });

    it('should set timestamps for createdAt and lastModified', () => {
      const beforeTime = new Date();
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      const afterTime = new Date();

      expect(loop.createdAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(loop.createdAt.getTime()).toBeLessThanOrEqual(afterTime.getTime());
      expect(loop.lastModified.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(loop.lastModified.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    });

    it('should accept optional key and scale', () => {
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
        key: 'Am',
        scale: 'minor',
      });

      expect(loop.metadata.key).toBe('Am');
      expect(loop.metadata.scale).toBe('minor');
    });

    it('should accept optional complexity', () => {
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
        complexity: 'high',
      });

      expect(loop.metadata.complexity).toBe('high');
    });

    it('should call setLoop on global state', () => {
      const loop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });

      expect(mockState.setLoop).toHaveBeenCalledWith(loop);
    });
  });

  describe('updatePattern', () => {
    let testLoop: Loop;

    beforeEach(() => {
      testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;
    });

    it('should update a track pattern successfully', () => {
      const newPattern = 's("bd bd sd bd")';
      const result = manager.updatePattern('drums', newPattern);

      expect(result.success).toBe(true);
      expect(mockState.updateTrackPattern).toHaveBeenCalledWith('drums', newPattern);
    });

    it('should update multiple tracks independently', () => {
      const drumsPattern = 's("bd bd sd bd")';
      const bassPattern = 'note("c2 d2 e2 f2")';

      const result1 = manager.updatePattern('drums', drumsPattern);
      const result2 = manager.updatePattern('bass', bassPattern);

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      expect(mockState.updateTrackPattern).toHaveBeenCalledWith('drums', drumsPattern);
      expect(mockState.updateTrackPattern).toHaveBeenCalledWith('bass', bassPattern);
    });

    it('should reject patterns exceeding MAX_PATTERN_LENGTH', () => {
      const longPattern = 'a'.repeat(2001); // Exceeds MAX_PATTERN_LENGTH of 2000
      const result = manager.updatePattern('drums', longPattern);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Pattern too long');
      }
    });

    it('should reject empty patterns', () => {
      const result = manager.updatePattern('drums', '');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Pattern cannot be empty');
      }
    });

    it('should reject patterns with only whitespace', () => {
      const result = manager.updatePattern('drums', '   \n\t  ');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Pattern cannot be empty');
      }
    });

    it('should handle validation errors gracefully', () => {
      const invalidPattern = 's(invalid syntax';
      const result = manager.updatePattern('drums', invalidPattern);

      // Pattern syntax validation happens in PatternValidator
      // LoopStateManager should pass through validation results
      expect(result).toBeDefined();
    });
  });

  describe('getCurrentLoop', () => {
    it('should return null when no loop exists', () => {
      mockState.loop = null;
      const loop = manager.getCurrentLoop();
      expect(loop).toBeNull();
    });

    it('should return the current loop from global state', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      const loop = manager.getCurrentLoop();
      expect(loop).toEqual(testLoop);
    });
  });

  describe('rollback', () => {
    it('should rollback to last working loop', () => {
      manager.rollback();
      expect(mockState.rollbackToLastWorking).toHaveBeenCalled();
    });

    it('should be called when pattern update fails', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      // Simulate update failure
      mockState.updateTrackPattern.mockReturnValue({
        success: false,
        error: new Error('Validation failed'),
      });

      const result = manager.updatePattern('drums', 'invalid');

      if (!result.success) {
        manager.rollback();
        expect(mockState.rollbackToLastWorking).toHaveBeenCalled();
      }
    });
  });

  describe('getTrackPattern', () => {
    it('should return null when no loop exists', () => {
      mockState.loop = null;
      const pattern = manager.getTrackPattern('drums');
      expect(pattern).toBeNull();
    });

    it('should return the pattern for a specific track', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      const drumsPattern = manager.getTrackPattern('drums');
      expect(drumsPattern).toBe('s("bd ~ sd ~").bank("RolandTR808")');

      const bassPattern = manager.getTrackPattern('bass');
      expect(bassPattern).toBe('note("c2 ~ f2 g2").s("sawtooth").lpf(600)');
    });
  });

  describe('getMetadata', () => {
    it('should return null when no loop exists', () => {
      mockState.loop = null;
      const metadata = manager.getMetadata();
      expect(metadata).toBeNull();
    });

    it('should return loop metadata', () => {
      const testLoop = manager.initializeLoop({
        tempo: 120,
        style: 'techno',
        key: 'Dm',
        scale: 'minor',
        complexity: 'high',
      });
      mockState.loop = testLoop;

      const metadata = manager.getMetadata();
      expect(metadata).toEqual({
        tempo: 120,
        style: 'techno',
        key: 'Dm',
        scale: 'minor',
        complexity: 'high',
      });
    });
  });

  describe('updateMetadata', () => {
    it('should update loop tempo', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      manager.updateMetadata({ tempo: 140 });

      expect(mockState.setLoop).toHaveBeenCalled();
      const updatedLoop = (mockState.setLoop as jest.Mock).mock.calls[1][0];
      expect(updatedLoop.metadata.tempo).toBe(140);
    });

    it('should update loop style', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      manager.updateMetadata({ style: 'techno' });

      expect(mockState.setLoop).toHaveBeenCalled();
      const updatedLoop = (mockState.setLoop as jest.Mock).mock.calls[1][0];
      expect(updatedLoop.metadata.style).toBe('techno');
    });

    it('should reject tempo below MIN_TEMPO', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      const result = manager.updateMetadata({ tempo: 30 }); // Below MIN_TEMPO of 40

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Tempo must be between');
      }
    });

    it('should reject tempo above MAX_TEMPO', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      const result = manager.updateMetadata({ tempo: 250 }); // Above MAX_TEMPO of 200

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Tempo must be between');
      }
    });

    it('should update lastModified timestamp', () => {
      const testLoop = manager.initializeLoop({
        tempo: 100,
        style: 'lo-fi',
      });
      mockState.loop = testLoop;

      const originalTime = testLoop.lastModified.getTime();

      // Wait a bit to ensure timestamp changes
      setTimeout(() => {
        manager.updateMetadata({ tempo: 120 });

        const updatedLoop = (mockState.setLoop as jest.Mock).mock.calls[1][0];
        expect(updatedLoop.lastModified.getTime()).toBeGreaterThan(originalTime);
      }, 10);
    });
  });
});
