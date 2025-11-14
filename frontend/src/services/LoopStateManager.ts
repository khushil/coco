import { Loop, LoopMetadata } from '../types/Loop';
import { Track, DEFAULT_PATTERNS } from '../types/Track';
import { TrackName, Result } from '../types';
import { useGlobalState } from '../state/globalState';
import { logger } from '../utils/logger';
import { MAX_PATTERN_LENGTH, MIN_TEMPO, MAX_TEMPO } from '../config/constants';

/**
 * LoopStateManager
 *
 * Manages loop state operations:
 * - Initialize new loops
 * - Update track patterns
 * - Update metadata
 * - Retrieve current state
 * - Rollback on errors
 */
export class LoopStateManager {
  /**
   * Initialize a new loop with default patterns
   */
  initializeLoop(metadata: Omit<LoopMetadata, 'tempo'> & { tempo: number }): Loop {
    const now = new Date();

    const loop: Loop = {
      id: crypto.randomUUID(),
      metadata: {
        tempo: metadata.tempo,
        style: metadata.style,
        key: metadata.key,
        scale: metadata.scale,
        complexity: metadata.complexity,
      },
      tracks: {
        drums: {
          name: 'drums',
          pattern: DEFAULT_PATTERNS.drums,
          muted: false,
          lastModified: now,
        },
        bass: {
          name: 'bass',
          pattern: DEFAULT_PATTERNS.bass,
          muted: false,
          lastModified: now,
        },
        chords: {
          name: 'chords',
          pattern: DEFAULT_PATTERNS.chords,
          muted: false,
          lastModified: now,
        },
      },
      createdAt: now,
      lastModified: now,
    };

    // Update global state
    useGlobalState.getState().setLoop(loop);

    logger.info('loop_initialized', {
      loopId: loop.id,
      tempo: loop.metadata.tempo,
      style: loop.metadata.style,
    });

    return loop;
  }

  /**
   * Update a track pattern
   */
  updatePattern(trackName: TrackName, pattern: string): Result<void, Error> {
    // Validate pattern
    if (!pattern || pattern.trim().length === 0) {
      return {
        success: false,
        error: new Error('Pattern cannot be empty'),
      };
    }

    if (pattern.length > MAX_PATTERN_LENGTH) {
      return {
        success: false,
        error: new Error(`Pattern too long (max ${MAX_PATTERN_LENGTH} characters)`),
      };
    }

    // Update via global state
    const result = useGlobalState.getState().updateTrackPattern(trackName, pattern);

    if (result.success) {
      logger.info('track_pattern_updated', {
        trackName,
        patternLength: pattern.length,
      });
    } else {
      logger.error('track_pattern_update_failed', { trackName }, result.error);
    }

    return result;
  }

  /**
   * Get current loop from global state
   */
  getCurrentLoop(): Loop | null {
    return useGlobalState.getState().loop;
  }

  /**
   * Get pattern for a specific track
   */
  getTrackPattern(trackName: TrackName): string | null {
    const loop = this.getCurrentLoop();
    if (!loop) return null;
    return loop.tracks[trackName].pattern;
  }

  /**
   * Get loop metadata
   */
  getMetadata(): LoopMetadata | null {
    const loop = this.getCurrentLoop();
    if (!loop) return null;
    return loop.metadata;
  }

  /**
   * Update loop metadata
   */
  updateMetadata(updates: Partial<LoopMetadata>): Result<void, Error> {
    const loop = this.getCurrentLoop();
    if (!loop) {
      return {
        success: false,
        error: new Error('No loop to update'),
      };
    }

    // Validate tempo if being updated
    if (updates.tempo !== undefined) {
      if (updates.tempo < MIN_TEMPO || updates.tempo > MAX_TEMPO) {
        return {
          success: false,
          error: new Error(`Tempo must be between ${MIN_TEMPO} and ${MAX_TEMPO} BPM`),
        };
      }
    }

    // Create updated loop
    const updatedLoop: Loop = {
      ...loop,
      metadata: {
        ...loop.metadata,
        ...updates,
      },
      lastModified: new Date(),
    };

    useGlobalState.getState().setLoop(updatedLoop);

    logger.info('loop_metadata_updated', {
      loopId: loop.id,
      updates,
    });

    return { success: true, value: undefined };
  }

  /**
   * Rollback to last working loop
   */
  rollback(): void {
    useGlobalState.getState().rollbackToLastWorking();
    logger.info('loop_rolled_back');
  }
}
