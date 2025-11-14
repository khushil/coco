import { useState, useRef, useEffect } from 'react';
import { useGlobalState } from '../state/globalState';
import { ConversationTurn } from '../types/ConversationTurn';
import { DEBOUNCE_USER_INPUT, MAX_USER_MESSAGE_LENGTH } from '../config/constants';

export interface ChatInterfaceProps {
  onSendMessage: (message: string) => Promise<void>;
}

/**
 * ChatInterface component
 *
 * Main conversational UI for loop creation and refinement:
 * - Displays conversation history
 * - Input field for user messages
 * - Send button
 * - Loading state during processing
 */
export function ChatInterface({ onSendMessage }: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const conversationHistory = useGlobalState((state) => state.conversationHistory);
  const isProcessing = useGlobalState((state) => state.isProcessing);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const message = inputValue.trim();
    if (!message || isSending || isProcessing) return;

    if (message.length > MAX_USER_MESSAGE_LENGTH) {
      // Could show error via global state
      return;
    }

    setIsSending(true);
    setInputValue(''); // Clear input immediately

    try {
      await onSendMessage(message);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-messages">
        {conversationHistory.length === 0 ? (
          <div className="chat-welcome">
            <h2>Welcome to Strudel Co-Composer</h2>
            <p>
              Describe the music loop you'd like to create, and I'll generate Strudel patterns
              for you.
            </p>
            <div className="chat-examples">
              <p className="examples-title">Try saying:</p>
              <ul>
                <li>"Create a chill lo-fi beat"</li>
                <li>"Generate a funky disco groove"</li>
                <li>"Make a dark techno loop"</li>
              </ul>
            </div>
          </div>
        ) : (
          conversationHistory.map((turn) => (
            <ConversationTurnDisplay key={turn.id} turn={turn} />
          ))
        )}

        {isProcessing && (
          <div className="message assistant loading">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Describe the loop you want to create..."
          className="chat-input"
          disabled={isSending || isProcessing}
          maxLength={MAX_USER_MESSAGE_LENGTH}
          autoFocus
        />
        <button
          type="submit"
          className="chat-send-button"
          disabled={!inputValue.trim() || isSending || isProcessing}
        >
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

/**
 * ConversationTurnDisplay
 *
 * Displays a single conversation turn (user message + assistant response)
 */
function ConversationTurnDisplay({ turn }: { turn: ConversationTurn }) {
  return (
    <div className="conversation-turn">
      <div className="message user">
        <div className="message-avatar">👤</div>
        <div className="message-content">
          <p>{turn.userMessage}</p>
        </div>
      </div>

      <div className={`message assistant ${turn.success ? '' : 'error'}`}>
        <div className="message-avatar">🤖</div>
        <div className="message-content">
          <p>{turn.assistantResponse}</p>
          {turn.affectedTracks && turn.affectedTracks.length > 0 && (
            <div className="affected-tracks">
              <span className="label">Modified tracks:</span>
              {turn.affectedTracks.map((track) => (
                <span key={track} className="track-badge">
                  {track}
                </span>
              ))}
            </div>
          )}
          <div className="message-meta">
            <span className="intent-badge">{turn.intent}</span>
            <span className="timestamp">
              {new Date(turn.timestamp).toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
