import { ConversationTurn } from '../types/ConversationTurn';
import { IntentType } from '../types';
import { Loop } from '../types/Loop';
import { MAX_CONVERSATION_HISTORY } from '../config/constants';
import { logger } from '../utils/logger';

/**
 * ConversationManager
 *
 * Manages conversation history and intent classification
 * - Maintains conversation turns
 * - Classifies user intents
 * - Builds context for LLM requests
 */
export class ConversationManager {
  private history: ConversationTurn[] = [];

  /**
   * Get conversation history
   */
  getHistory(): ConversationTurn[] {
    return [...this.history];
  }

  /**
   * Add a turn to conversation history
   */
  addTurn(turn: ConversationTurn): void {
    this.history.push(turn);

    // Limit history to MAX_CONVERSATION_HISTORY
    if (this.history.length > MAX_CONVERSATION_HISTORY) {
      this.history = this.history.slice(-MAX_CONVERSATION_HISTORY);
      logger.debug('conversation_history_trimmed', {
        maxTurns: MAX_CONVERSATION_HISTORY,
      });
    }

    logger.debug('conversation_turn_added', {
      turnId: turn.id,
      intent: turn.intent,
      historyLength: this.history.length,
    });
  }

  /**
   * Classify user intent from message
   */
  classifyIntent(message: string): IntentType {
    const lowerMessage = message.toLowerCase().trim();

    // Empty or very short messages default to question
    if (lowerMessage.length === 0) {
      return 'question';
    }

    // Control intents (playback commands)
    const controlKeywords = [
      'play',
      'stop',
      'pause',
      'mute',
      'unmute',
      'solo',
      'volume',
    ];
    if (controlKeywords.some((kw) => lowerMessage.includes(kw))) {
      return 'control';
    }

    // Creation intents (new loop)
    const creationKeywords = [
      'create',
      'generate',
      'make',
      'new',
      'build',
      'start',
    ];
    if (creationKeywords.some((kw) => lowerMessage.includes(kw))) {
      // Check if it's not a refinement ("make it faster" vs "make a beat")
      const refinementIndicators = ['it', 'this', 'that', 'them', 'the'];
      const hasRefinementIndicator = refinementIndicators.some((ind) =>
        lowerMessage.includes(ind)
      );

      if (hasRefinementIndicator && this.history.length > 0) {
        return 'refinement';
      }

      return 'creation';
    }

    // Refinement intents (modify existing)
    const refinementKeywords = [
      'change',
      'modify',
      'adjust',
      'update',
      'faster',
      'slower',
      'louder',
      'quieter',
      'more',
      'less',
      'add',
      'remove',
      'simplify',
      'complex',
    ];
    if (refinementKeywords.some((kw) => lowerMessage.includes(kw))) {
      return 'refinement';
    }

    // Question intents
    const questionKeywords = [
      'what',
      'how',
      'why',
      'when',
      'where',
      'who',
      'explain',
      'tell',
      '?',
    ];
    if (questionKeywords.some((kw) => lowerMessage.includes(kw))) {
      return 'question';
    }

    // Default to question for ambiguous cases
    return 'question';
  }

  /**
   * Build context string for LLM from recent conversation
   */
  buildContext(userMessage: string, currentLoop: Loop | null): string {
    let context = '';

    // Add current loop state if available
    if (currentLoop) {
      context += 'Current loop state:\n';
      context += `- Tempo: ${currentLoop.metadata.tempo} BPM\n`;
      context += `- Style: ${currentLoop.metadata.style}\n`;
      if (currentLoop.metadata.key) {
        context += `- Key: ${currentLoop.metadata.key}\n`;
      }
      if (currentLoop.metadata.scale) {
        context += `- Scale: ${currentLoop.metadata.scale}\n`;
      }
      context += '\nCurrent patterns:\n';
      Object.entries(currentLoop.tracks).forEach(([trackName, track]) => {
        context += `- ${trackName}: ${track.pattern}\n`;
      });
      context += '\n';
    }

    // Add recent conversation history (last 5-7 turns for token efficiency)
    const recentHistory = this.history.slice(-7);
    if (recentHistory.length > 0) {
      context += 'Recent conversation:\n';
      recentHistory.forEach((turn) => {
        context += `User: ${turn.userMessage}\n`;
        context += `Assistant: ${turn.assistantResponse}\n`;
      });
      context += '\n';
    } else {
      context += 'No previous conversation.\n\n';
    }

    // Add current user message
    context += `Current user message: ${userMessage}\n`;

    return context;
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.history = [];
    logger.info('conversation_history_cleared');
  }

  /**
   * Get the last conversation turn
   */
  getLastTurn(): ConversationTurn | null {
    if (this.history.length === 0) {
      return null;
    }
    return this.history[this.history.length - 1];
  }
}
