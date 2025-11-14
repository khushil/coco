import { UserFacingError } from '../types/PatternValidation';

export interface ErrorDisplayProps {
  error: UserFacingError;
  onDismiss: () => void;
}

/**
 * ErrorDisplay component
 *
 * Displays user-friendly error messages with:
 * - Title and main message
 * - Actionable guidance for resolution
 * - Technical details (dev mode only)
 * - Dismiss action
 *
 * Design: Overlay modal with semi-transparent backdrop
 */
export function ErrorDisplay({ error, onDismiss }: ErrorDisplayProps) {
  return (
    <div className="error-overlay" onClick={onDismiss}>
      <div
        className="error-content"
        onClick={(e) => e.stopPropagation()}
        role="alert"
        aria-live="assertive"
      >
        <div className="error-header">
          <svg
            className="error-icon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <h2 className="error-title">{error.title}</h2>
        </div>

        <p className="error-message">{error.message}</p>

        {error.actionable && (
          <div className="error-actionable">
            <strong>What to try:</strong>
            <p>{error.actionable}</p>
          </div>
        )}

        {error.technical && (
          <details className="error-technical">
            <summary>Technical Details (Dev Mode)</summary>
            <pre>
              <code>{error.technical}</code>
            </pre>
          </details>
        )}

        <div className="error-actions">
          <button
            onClick={onDismiss}
            className="error-dismiss-button"
            autoFocus
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
