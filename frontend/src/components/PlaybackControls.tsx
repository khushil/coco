import { useGlobalState } from '../state/globalState';
import { playbackManager } from '../services/audio/PlaybackManager';
import { TrackName } from '../types';

/**
 * PlaybackControls component
 *
 * Controls for audio playback:
 * - Play/Pause/Stop buttons
 * - Mute toggles for each track
 * - Loop metadata display (tempo, style)
 */
export function PlaybackControls() {
  const loop = useGlobalState((state) => state.loop);
  const playbackState = useGlobalState((state) => state.playbackState);
  const muteState = useGlobalState((state) => state.muteState);
  const setError = useGlobalState((state) => state.setError);

  if (!loop) {
    return (
      <div className="playback-controls">
        <div className="no-loop-message">
          <p>No loop created yet. Send a message to create one!</p>
        </div>
      </div>
    );
  }

  const handlePlay = async () => {
    try {
      await playbackManager.play();
    } catch (error) {
      setError({
        title: 'Playback Error',
        message: 'Failed to start playback',
        actionable: 'Try again or refresh the page',
        technical: (error as Error).message,
      });
    }
  };

  const handlePause = () => {
    try {
      playbackManager.pause();
    } catch (error) {
      console.error('Pause failed:', error);
    }
  };

  const handleStop = () => {
    try {
      playbackManager.stop();
    } catch (error) {
      console.error('Stop failed:', error);
    }
  };

  const handleToggleMute = async (trackName: TrackName) => {
    try {
      await playbackManager.toggleMute(trackName);
    } catch (error) {
      setError({
        title: 'Mute Error',
        message: `Failed to toggle mute for ${trackName}`,
        actionable: 'Try again',
        technical: (error as Error).message,
      });
    }
  };

  return (
    <div className="playback-controls">
      {/* Loop Metadata */}
      <div className="loop-metadata">
        <h3 className="metadata-title">Current Loop</h3>
        <div className="metadata-items">
          <div className="metadata-item">
            <span className="metadata-label">Tempo:</span>
            <span className="metadata-value">{loop.metadata.tempo} BPM</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Style:</span>
            <span className="metadata-value">{loop.metadata.style}</span>
          </div>
          {loop.metadata.key && (
            <div className="metadata-item">
              <span className="metadata-label">Key:</span>
              <span className="metadata-value">{loop.metadata.key}</span>
            </div>
          )}
        </div>
      </div>

      {/* Playback Buttons */}
      <div className="playback-buttons">
        {playbackState === 'playing' ? (
          <button onClick={handlePause} className="control-button pause">
            <span className="button-icon">⏸️</span>
            Pause
          </button>
        ) : (
          <button onClick={handlePlay} className="control-button play">
            <span className="button-icon">▶️</span>
            Play
          </button>
        )}

        <button
          onClick={handleStop}
          className="control-button stop"
          disabled={playbackState === 'stopped'}
        >
          <span className="button-icon">⏹️</span>
          Stop
        </button>
      </div>

      {/* Track Mute Controls */}
      <div className="track-controls">
        <h4 className="track-controls-title">Tracks</h4>
        <div className="track-list">
          {(['drums', 'bass', 'chords'] as const).map((trackName) => (
            <div key={trackName} className="track-item">
              <span className="track-name">{trackName}</span>
              <button
                onClick={() => handleToggleMute(trackName)}
                className={`mute-button ${muteState[trackName] ? 'muted' : ''}`}
              >
                {muteState[trackName] ? '🔇 Muted' : '🔊 Active'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
