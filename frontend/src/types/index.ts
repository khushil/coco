/**
 * Core domain types for Strudel Co-Composer Phase 0
 */

// Track types
export type TrackName = 'drums' | 'bass' | 'chords';

// Intent classification
export type IntentType = 'creation' | 'refinement' | 'question' | 'control';

// Playback state
export type PlaybackStatus = 'playing' | 'paused' | 'stopped';

// Audio context state
export type AudioContextState = 'suspended' | 'running' | 'closed' | 'uninitialized';

// Complexity levels
export type Complexity = 'simple' | 'medium' | 'complex';

// Validation error types
export type ValidationErrorType =
  | 'SYNTAX_ERROR'
  | 'COMPLEXITY_ERROR'
  | 'SECURITY_ERROR'
  | 'EVALUATION_ERROR'
  | 'SCHEMA_ERROR';

// Result type for error handling
export type Result<T, E = Error> =
  | { success: true; value: T }
  | { success: false; error: E };

// Re-export all types from other modules
export type { Loop, LoopMetadata } from './Loop';
export type { Track } from './Track';
export type { ConversationTurn } from './ConversationTurn';
export type { PatternValidationResult, ValidationError } from './PatternValidation';
