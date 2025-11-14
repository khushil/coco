import { repl, evalScope } from '@strudel.cycles/core';
import { getAudioContext, initAudioOnFirstClick } from '@strudel.cycles/webaudio';
import { Loop } from '../../types/Loop';
import { TrackName } from '../../types';
import { logger } from '../../utils/logger';
import { audioConfig } from '../../config/audioConfig';

/**
 * StrudelIntegration
 *
 * Manages Strudel audio engine integration:
 * - Initializes Strudel REPL and audio context
 * - Evaluates and plays patterns
 * - Handles pattern updates
 * - Manages mute state
 */
export class StrudelIntegration {
  private initialized = false;
  private audioContext: AudioContext | null = null;
  private currentPatterns: Map<TrackName, any> = new Map();

  /**
   * Initialize Strudel audio system
   * Must be called on user interaction (click) due to browser autoplay policies
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      logger.warn('strudel_already_initialized');
      return;
    }

    try {
      // Initialize audio context on user interaction
      await initAudioOnFirstClick();
      this.audioContext = getAudioContext();

      if (!this.audioContext) {
        throw new Error('Failed to initialize audio context');
      }

      logger.info('strudel_initialized', {
        sampleRate: this.audioContext.sampleRate,
        state: this.audioContext.state,
      });

      this.initialized = true;
    } catch (error) {
      logger.error('strudel_initialization_failed', {}, error as Error);
      throw error;
    }
  }

  /**
   * Check if Strudel is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Evaluate and prepare a pattern for playback
   */
  async evaluatePattern(trackName: TrackName, pattern: string): Promise<any> {
    if (!this.initialized) {
      throw new Error('Strudel not initialized. Call initialize() first.');
    }

    try {
      // Evaluate pattern using Strudel REPL
      const evaluated = repl(pattern, evalScope());

      // Store evaluated pattern
      this.currentPatterns.set(trackName, evaluated);

      logger.debug('pattern_evaluated', {
        trackName,
        patternLength: pattern.length,
      });

      return evaluated;
    } catch (error) {
      logger.error('pattern_evaluation_failed', { trackName, pattern }, error as Error);
      throw new Error(`Failed to evaluate pattern for ${trackName}: ${(error as Error).message}`);
    }
  }

  /**
   * Play a loop (all tracks)
   */
  async playLoop(loop: Loop): Promise<void> {
    if (!this.initialized) {
      throw new Error('Strudel not initialized');
    }

    try {
      // Evaluate all patterns
      const tracks: TrackName[] = ['drums', 'bass', 'chords'];
      for (const trackName of tracks) {
        const track = loop.tracks[trackName];
        if (!track.muted) {
          await this.evaluatePattern(trackName, track.pattern);
        }
      }

      // Set tempo
      // @ts-ignore - Strudel tempo setting
      if (window.strudelCycles) {
        // @ts-ignore
        window.strudelCycles.setTempo(loop.metadata.tempo);
      }

      logger.info('loop_playback_started', {
        loopId: loop.id,
        tempo: loop.metadata.tempo,
      });
    } catch (error) {
      logger.error('loop_playback_failed', { loopId: loop.id }, error as Error);
      throw error;
    }
  }

  /**
   * Stop all playback
   */
  stop(): void {
    try {
      // Stop all evaluated patterns
      this.currentPatterns.forEach((pattern, trackName) => {
        try {
          if (pattern && typeof pattern.stop === 'function') {
            pattern.stop();
          }
        } catch (error) {
          logger.warn('pattern_stop_failed', { trackName }, error as Error);
        }
      });

      this.currentPatterns.clear();

      logger.info('playback_stopped');
    } catch (error) {
      logger.error('stop_failed', {}, error as Error);
    }
  }

  /**
   * Update a single track pattern during playback
   */
  async updateTrackPattern(trackName: TrackName, pattern: string, muted: boolean): Promise<void> {
    if (!this.initialized) {
      throw new Error('Strudel not initialized');
    }

    try {
      // Stop old pattern for this track
      const oldPattern = this.currentPatterns.get(trackName);
      if (oldPattern && typeof oldPattern.stop === 'function') {
        oldPattern.stop();
      }

      // Evaluate and play new pattern if not muted
      if (!muted) {
        await this.evaluatePattern(trackName, pattern);
      } else {
        this.currentPatterns.delete(trackName);
      }

      logger.info('track_pattern_updated', { trackName, muted });
    } catch (error) {
      logger.error('track_update_failed', { trackName }, error as Error);
      throw error;
    }
  }

  /**
   * Mute/unmute a track
   */
  muteTrack(trackName: TrackName, muted: boolean): void {
    try {
      const pattern = this.currentPatterns.get(trackName);
      if (pattern) {
        if (muted && typeof pattern.stop === 'function') {
          pattern.stop();
          this.currentPatterns.delete(trackName);
        }
        // Note: Unmuting requires re-evaluating the pattern, handled by updateTrackPattern
      }

      logger.info('track_muted', { trackName, muted });
    } catch (error) {
      logger.error('mute_failed', { trackName, muted }, error as Error);
    }
  }

  /**
   * Get audio context state
   */
  getAudioState(): { state: string; sampleRate: number } | null {
    if (!this.audioContext) return null;

    return {
      state: this.audioContext.state,
      sampleRate: this.audioContext.sampleRate,
    };
  }

  /**
   * Resume audio context (for browsers that suspend it)
   */
  async resumeAudio(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
      logger.info('audio_context_resumed');
    }
  }
}
