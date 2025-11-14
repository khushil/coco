import { StrudelIntegration } from './StrudelIntegration';
import { Loop } from '../../types/Loop';
import { TrackName, PlaybackStatus } from '../../types';
import { useGlobalState } from '../../state/globalState';
import { logger } from '../../utils/logger';

/**
 * PlaybackManager
 *
 * High-level playback control:
 * - Manages playback state (playing/paused/stopped)
 * - Coordinates between Strudel and global state
 * - Handles play/pause/stop operations
 * - Syncs mute state with Strudel
 */
export class PlaybackManager {
  private strudelIntegration: StrudelIntegration;
  private audioEnabled = false;

  constructor() {
    this.strudelIntegration = new StrudelIntegration();
  }

  /**
   * Enable audio (must be called on user interaction)
   */
  async enableAudio(): Promise<void> {
    if (this.audioEnabled) {
      logger.warn('audio_already_enabled');
      return;
    }

    try {
      await this.strudelIntegration.initialize();
      this.audioEnabled = true;

      logger.info('audio_enabled');
    } catch (error) {
      logger.error('audio_enable_failed', {}, error as Error);
      throw new Error('Failed to enable audio: ' + (error as Error).message);
    }
  }

  /**
   * Check if audio is enabled
   */
  isAudioEnabled(): boolean {
    return this.audioEnabled;
  }

  /**
   * Play current loop
   */
  async play(): Promise<void> {
    if (!this.audioEnabled) {
      throw new Error('Audio not enabled. Call enableAudio() first.');
    }

    const loop = useGlobalState.getState().loop;
    if (!loop) {
      throw new Error('No loop to play');
    }

    try {
      await this.strudelIntegration.playLoop(loop);
      useGlobalState.getState().setPlaybackState('playing');

      logger.info('playback_started', { loopId: loop.id });
    } catch (error) {
      logger.error('play_failed', { loopId: loop.id }, error as Error);
      throw error;
    }
  }

  /**
   * Pause playback
   */
  pause(): void {
    if (!this.audioEnabled) return;

    try {
      this.strudelIntegration.stop();
      useGlobalState.getState().setPlaybackState('paused');

      logger.info('playback_paused');
    } catch (error) {
      logger.error('pause_failed', {}, error as Error);
    }
  }

  /**
   * Stop playback
   */
  stop(): void {
    if (!this.audioEnabled) return;

    try {
      this.strudelIntegration.stop();
      useGlobalState.getState().setPlaybackState('stopped');

      logger.info('playback_stopped');
    } catch (error) {
      logger.error('stop_failed', {}, error as Error);
    }
  }

  /**
   * Update a track pattern during playback
   */
  async updateTrackPattern(trackName: TrackName, pattern: string): Promise<void> {
    if (!this.audioEnabled) return;

    const muteState = useGlobalState.getState().muteState;
    const muted = muteState[trackName];

    try {
      await this.strudelIntegration.updateTrackPattern(trackName, pattern, muted);

      logger.info('track_updated_during_playback', { trackName, muted });
    } catch (error) {
      logger.error('track_update_failed', { trackName }, error as Error);
      throw error;
    }
  }

  /**
   * Toggle mute for a track
   */
  async toggleMute(trackName: TrackName): Promise<void> {
    if (!this.audioEnabled) {
      // Just update state if audio not enabled
      useGlobalState.getState().toggleMute(trackName);
      return;
    }

    // Get current state
    const state = useGlobalState.getState();
    const currentMuteState = state.muteState[trackName];
    const newMuteState = !currentMuteState;

    // Update global state
    state.toggleMute(trackName);

    // If currently playing, update Strudel
    if (state.playbackState === 'playing') {
      const loop = state.loop;
      if (loop) {
        const pattern = loop.tracks[trackName].pattern;

        try {
          await this.strudelIntegration.updateTrackPattern(
            trackName,
            pattern,
            newMuteState
          );

          logger.info('track_mute_toggled', { trackName, muted: newMuteState });
        } catch (error) {
          logger.error('mute_toggle_failed', { trackName }, error as Error);
          // Revert state change
          state.toggleMute(trackName);
          throw error;
        }
      }
    }
  }

  /**
   * Get playback status
   */
  getPlaybackStatus(): PlaybackStatus {
    return useGlobalState.getState().playbackState;
  }

  /**
   * Get audio state info
   */
  getAudioState() {
    if (!this.audioEnabled) return null;
    return this.strudelIntegration.getAudioState();
  }

  /**
   * Resume audio context if suspended
   */
  async resumeAudio(): Promise<void> {
    if (!this.audioEnabled) return;
    await this.strudelIntegration.resumeAudio();
  }
}

// Export singleton instance
export const playbackManager = new PlaybackManager();
