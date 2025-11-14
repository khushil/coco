/**
 * Application constants
 */

// Conversation management
export const MAX_CONVERSATION_HISTORY = 20;         // Max turns to retain
export const MAX_USER_MESSAGE_LENGTH = 1000;       // Max user input length
export const MAX_ASSISTANT_RESPONSE_LENGTH = 5000; // Max response length

// Pattern validation
export const MAX_PATTERN_LENGTH = 2000;            // Max pattern string length
export const MAX_COMPLEXITY_SCORE = 80;            // Max allowed complexity

// Debounce delays
export const DEBOUNCE_USER_INPUT = 500;            // 500ms debounce for user input

// Tempo constraints
export const MIN_TEMPO = 40;                       // Minimum BPM
export const MAX_TEMPO = 200;                      // Maximum BPM

// Track names
export const TRACK_NAMES = ['drums', 'bass', 'chords'] as const;

// Intent types
export const INTENT_TYPES = ['creation', 'refinement', 'question', 'control'] as const;

// App info
export const APP_NAME = 'Strudel Co-Composer';
export const APP_VERSION = '0.1.0';
export const PHASE = 'Phase 0 - Prototype';
