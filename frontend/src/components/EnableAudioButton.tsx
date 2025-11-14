import { useState } from 'react';

export interface EnableAudioButtonProps {
  onEnableAudio: () => Promise<void>;
}

/**
 * EnableAudioButton component
 *
 * Button to enable audio (required due to browser autoplay policies)
 * Must be clicked by user before any audio can play
 */
export function EnableAudioButton({ onEnableAudio }: EnableAudioButtonProps) {
  const [isEnabling, setIsEnabling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setIsEnabling(true);
    setError(null);

    try {
      await onEnableAudio();
    } catch (err) {
      setError((err as Error).message);
      setIsEnabling(false);
    }
  };

  return (
    <div className="enable-audio-container">
      <div className="enable-audio-content">
        <h3 className="enable-audio-title">Enable Audio</h3>
        <p className="enable-audio-description">
          Click the button below to enable audio playback.
          This is required by your browser before any sound can play.
        </p>

        <button
          onClick={handleClick}
          disabled={isEnabling}
          className="enable-audio-button"
        >
          {isEnabling ? (
            <>
              <span className="spinner"></span>
              Enabling Audio...
            </>
          ) : (
            <>
              <span className="audio-icon">🔊</span>
              Enable Audio
            </>
          )}
        </button>

        {error && (
          <div className="enable-audio-error">
            <p>Failed to enable audio: {error}</p>
            <button onClick={handleClick} className="retry-button">
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
