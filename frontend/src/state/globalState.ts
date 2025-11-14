import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Loop } from '../types/Loop';
import { ConversationTurn } from '../types/ConversationTurn';
import { UserFacingError } from '../types/PatternValidation';
import { PlaybackStatus, TrackName, Result } from '../types';
import { MAX_CONVERSATION_HISTORY } from '../config/constants';
import { logger } from '../utils/logger';

/**
 * Global application state
 */
export interface GlobalState {
  // Core state
  loop: Loop | null;
  conversationHistory: ConversationTurn[];
  playbackState: PlaybackStatus;
  isProcessing: boolean;
  error: UserFacingError | null;
  muteState: Record<TrackName, boolean>;
  lastWorkingLoop: Loop | null;

  // Actions
  setLoop: (loop: Loop) => void;
  updateTrackPattern: (trackName: TrackName, pattern: string) => Result<void, Error>;
  toggleMute: (trackName: TrackName) => void;
  setPlaybackState: (state: PlaybackStatus) => void;
  addConversationTurn: (turn: ConversationTurn) => void;
  setError: (error: UserFacingError | null) => void;
  setProcessing: (isProcessing: boolean) => void;
  rollbackToLastWorking: () => void;
  clearHistory: () => void;
}

export const useGlobalState = create<GlobalState>()(
  immer((set) => ({
    // Initial state
    loop: null,
    conversationHistory: [],
    playbackState: 'stopped',
    isProcessing: false,
    error: null,
    muteState: {
      drums: false,
      bass: false,
      chords: false,
    },
    lastWorkingLoop: null,

    // Actions
    setLoop: (loop: Loop) => {
      set((state) => {
        // Snapshot current loop before updating
        if (state.loop) {
          state.lastWorkingLoop = state.loop;
        }
        state.loop = loop;

        // Update mute state from loop
        state.muteState = {
          drums: loop.tracks.drums.muted,
          bass: loop.tracks.bass.muted,
          chords: loop.tracks.chords.muted,
        };

        logger.info('loop_updated', {
          loopId: loop.id,
          tempo: loop.metadata.tempo,
          style: loop.metadata.style,
        });
      });
    },

    updateTrackPattern: (trackName: TrackName, pattern: string): Result<void, Error> => {
      try {
        set((state) => {
          if (!state.loop) {
            throw new Error('No loop to update');
          }

          // Snapshot before update
          state.lastWorkingLoop = state.loop;

          // Update pattern
          state.loop.tracks[trackName].pattern = pattern;
          state.loop.tracks[trackName].lastModified = new Date();
          state.loop.lastModified = new Date();

          logger.info('track_pattern_updated', {
            trackName,
            loopId: state.loop.id,
          });
        });

        return { success: true, value: undefined };
      } catch (error) {
        logger.error('track_pattern_update_failed', { trackName }, error as Error);
        return { success: false, error: error as Error };
      }
    },

    toggleMute: (trackName: TrackName) => {
      set((state) => {
        state.muteState[trackName] = !state.muteState[trackName];

        if (state.loop) {
          state.loop.tracks[trackName].muted = state.muteState[trackName];
        }

        logger.info('track_mute_toggled', {
          trackName,
          muted: state.muteState[trackName],
        });
      });
    },

    setPlaybackState: (playbackState: PlaybackStatus) => {
      set((state) => {
        state.playbackState = playbackState;
        logger.info('playback_state_changed', { playbackState });
      });
    },

    addConversationTurn: (turn: ConversationTurn) => {
      set((state) => {
        state.conversationHistory.push(turn);

        // Limit history to max turns
        if (state.conversationHistory.length > MAX_CONVERSATION_HISTORY) {
          state.conversationHistory = state.conversationHistory.slice(-MAX_CONVERSATION_HISTORY);
        }

        logger.info('conversation_turn_added', {
          turnId: turn.id,
          intent: turn.intent,
          success: turn.success,
        });
      });
    },

    setError: (error: UserFacingError | null) => {
      set((state) => {
        state.error = error;
        if (error) {
          logger.warn('user_facing_error_set', { error: error.message });
        }
      });
    },

    setProcessing: (isProcessing: boolean) => {
      set((state) => {
        state.isProcessing = isProcessing;
      });
    },

    rollbackToLastWorking: () => {
      set((state) => {
        if (state.lastWorkingLoop) {
          state.loop = state.lastWorkingLoop;
          logger.info('loop_rolled_back', {
            loopId: state.lastWorkingLoop.id,
          });
        } else {
          logger.warn('rollback_failed_no_previous_loop');
        }
      });
    },

    clearHistory: () => {
      set((state) => {
        state.conversationHistory = [];
        logger.info('conversation_history_cleared');
      });
    },
  }))
);
