import { useGlobalState } from './state/globalState';
import { APP_NAME, PHASE } from './config/constants';
import { logger } from './utils/logger';
import { useEffect, useState } from 'react';
import { ErrorDisplay } from './components/ErrorDisplay';
import { ChatInterface } from './components/ChatInterface';
import { EnableAudioButton } from './components/EnableAudioButton';
import { PlaybackControls } from './components/PlaybackControls';
import { playbackManager } from './services/audio/PlaybackManager';
import { ConversationManager } from './services/ConversationManager';
import { LoopStateManager } from './services/LoopStateManager';
import { PatternGenerator } from './services/PatternGenerator';
import { toUserFacingError } from './utils/errorHandling';

/**
 * Root application component
 *
 * Orchestrates all services and manages application flow:
 * - Audio initialization
 * - Message handling
 * - Loop creation and refinement
 * - Error management
 */
function App() {
  const error = useGlobalState((state) => state.error);
  const setError = useGlobalState((state) => state.setError);
  const setProcessing = useGlobalState((state) => state.setProcessing);
  const addConversationTurn = useGlobalState((state) => state.addConversationTurn);

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [conversationManager] = useState(() => new ConversationManager());
  const [loopStateManager] = useState(() => new LoopStateManager());
  const [patternGenerator] = useState(() => new PatternGenerator());

  useEffect(() => {
    logger.info('app_mounted', {
      appName: APP_NAME,
      phase: PHASE,
    });
  }, []);

  const handleEnableAudio = async () => {
    try {
      await playbackManager.enableAudio();
      setAudioEnabled(true);
      logger.info('audio_enabled_by_user');
    } catch (error) {
      logger.error('audio_enable_failed', {}, error as Error);
      throw error;
    }
  };

  const handleSendMessage = async (userMessage: string) => {
    setProcessing(true);
    setError(null);

    try {
      // Classify intent
      const intent = conversationManager.classifyIntent(userMessage);
      logger.info('user_message_received', { intent, messageLength: userMessage.length });

      // Build context for LLM
      const currentLoop = loopStateManager.getCurrentLoop();
      const context = conversationManager.buildContext(userMessage, currentLoop);

      // Generate patterns from LLM
      const generateResult = await patternGenerator.generateFromDescription(
        userMessage,
        intent,
        currentLoop,
        context
      );

      if (!generateResult.success) {
        throw generateResult.error;
      }

      const { patterns, metadata, explanation, affectedTracks } = generateResult.value;

      // Create or update loop
      let loop;
      if (intent === 'creation' || !currentLoop) {
        // Create new loop
        loop = loopStateManager.initializeLoop(metadata);

        // Update all patterns
        for (const trackName of ['drums', 'bass', 'chords'] as const) {
          const updateResult = loopStateManager.updatePattern(trackName, patterns[trackName]);
          if (!updateResult.success) {
            throw updateResult.error;
          }
        }
      } else {
        // Update existing loop (refinement)
        if (metadata.tempo !== currentLoop.metadata.tempo) {
          loopStateManager.updateMetadata({ tempo: metadata.tempo });
        }

        // Update affected tracks or all tracks
        const tracksToUpdate = affectedTracks || (['drums', 'bass', 'chords'] as const);
        for (const trackName of tracksToUpdate) {
          const updateResult = loopStateManager.updatePattern(trackName, patterns[trackName]);
          if (!updateResult.success) {
            throw updateResult.error;
          }
        }

        loop = loopStateManager.getCurrentLoop()!;
      }

      // Add conversation turn
      addConversationTurn({
        id: crypto.randomUUID(),
        timestamp: new Date(),
        userMessage,
        assistantResponse: explanation,
        intent,
        affectedTracks: affectedTracks || ['drums', 'bass', 'chords'],
        success: true,
      });

      logger.info('message_processed_successfully', {
        intent,
        loopId: loop.id,
      });
    } catch (error) {
      logger.error('message_processing_failed', { userMessage }, error as Error);

      // Convert to user-facing error
      const userError = toUserFacingError(error as Error, { userMessage });
      setError(userError);

      // Add failed conversation turn
      addConversationTurn({
        id: crypto.randomUUID(),
        timestamp: new Date(),
        userMessage,
        assistantResponse: `Sorry, I encountered an error: ${userError.message}`,
        intent: conversationManager.classifyIntent(userMessage),
        affectedTracks: [],
        success: false,
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>{APP_NAME}</h1>
        <span className="phase-badge">{PHASE}</span>
      </header>

      <main className="app-main">
        {error && <ErrorDisplay error={error} onDismiss={() => setError(null)} />}

        {!audioEnabled ? (
          <EnableAudioButton onEnableAudio={handleEnableAudio} />
        ) : (
          <div className="app-content">
            <ChatInterface onSendMessage={handleSendMessage} />
            <PlaybackControls />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>A conversational interface for Strudel pattern creation</p>
      </footer>
    </div>
  );
}

export default App;
