/**
 * Frontend Internal API Contracts
 * Strudel Co-Composer Phase 0 Prototype
 *
 * This file defines TypeScript interfaces for internal frontend services.
 * These are NOT REST APIs - they are in-process method contracts between
 * frontend layers (UI → Services → Pattern Gen → Audio).
 */

// ============================================================================
// Core Domain Types
// ============================================================================

export type TrackName = 'drums' | 'bass' | 'chords';

export type IntentType = 'creation' | 'refinement' | 'question' | 'control';

export type PlaybackStatus = 'playing' | 'paused' | 'stopped';

export type AudioContextState = 'suspended' | 'running' | 'closed' | 'uninitialized';

export type Complexity = 'simple' | 'medium' | 'complex';

export type ValidationErrorType =
  | 'SYNTAX_ERROR'
  | 'COMPLEXITY_ERROR'
  | 'SECURITY_ERROR'
  | 'EVALUATION_ERROR'
  | 'SCHEMA_ERROR';

// ============================================================================
// Entity Types (from data-model.md)
// ============================================================================

export interface LoopMetadata {
  tempo: number;                    // 40-200 BPM
  key?: string;                     // e.g., "Am", "C#", "Bb"
  scale?: string;                   // "major", "minor", "dorian", etc.
  style: string;                    // "chill lo-fi", "techno", etc.
  complexity?: Complexity;
}

export interface Track {
  name: TrackName;
  pattern: string;                  // Strudel pattern code (max 2000 chars)
  muted: boolean;
  lastModified: Date;
}

export interface Loop {
  id: string;                       // UUID v4
  metadata: LoopMetadata;
  tracks: Record<TrackName, Track>;
  createdAt: Date;
  lastModified: Date;
}

export interface ConversationTurn {
  id: string;                       // UUID v4
  userMessage: string;              // Max 1000 chars
  assistantResponse: string;        // Max 5000 chars
  timestamp: Date;
  intent: IntentType;
  affectedTracks: TrackName[];
  success: boolean;
  error?: Error;
}

export interface PatternValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
  validatedPattern?: string;
  complexityScore?: number;         // 0-100
}

export interface ValidationError {
  type: ValidationErrorType;
  message: string;
  position?: number;                // Character position of error
  suggestion?: string;              // Suggested fix
}

export interface UserFacingError {
  title: string;
  message: string;
  actionable?: string;              // What user can do to fix
  technical?: string;               // Technical details (dev mode only)
}

// ============================================================================
// Result Type (for error handling)
// ============================================================================

export type Result<T, E = Error> =
  | { success: true; value: T }
  | { success: false; error: E };

// ============================================================================
// ConversationManager Interface
// ============================================================================

export interface ConversationManager {
  /**
   * Process user message and orchestrate LLM call + state update
   * @param message User's natural language input
   * @returns ConversationTurn with assistant response and updated state
   */
  processUserMessage(message: string): Promise<ConversationTurn>;

  /**
   * Classify user message intent
   * @param message User message
   * @returns Intent classification
   */
  classifyIntent(message: string): IntentType;

  /**
   * Generate LLM prompt with context
   * @param message User message
   * @param loopState Current loop state (null if no loop)
   * @param conversationHistory Recent conversation history
   * @returns Formatted prompt for LLM API
   */
  generateLLMPrompt(
    message: string,
    loopState: Loop | null,
    conversationHistory: ConversationTurn[]
  ): string;

  /**
   * Parse LLM response and extract pattern change request
   * @param response Raw LLM API response
   * @returns Parsed pattern change request
   */
  parseLLMResponse(response: string): Result<PatternChangeRequest, Error>;

  /**
   * Handle errors gracefully and generate user-facing error
   * @param error Original error
   * @param context Error context (user input, loop state, etc.)
   * @returns User-friendly error message
   */
  handleError(error: Error, context: Record<string, unknown>): UserFacingError;
}

export interface PatternChangeRequest {
  trackName: TrackName | 'all';
  newPattern: string;
  explanation: string;
  metadataChanges?: Partial<LoopMetadata>;
}

// ============================================================================
// LoopStateManager Interface
// ============================================================================

export interface LoopStateManager {
  /**
   * Create new loop from metadata and initial patterns
   * @param metadata Loop metadata (tempo, key, style)
   * @param tracks Initial track patterns
   * @returns Created loop
   */
  createLoop(metadata: LoopMetadata, tracks: Record<TrackName, Track>): Loop;

  /**
   * Update specific track pattern
   * @param trackName Track to update
   * @param pattern New Strudel pattern
   * @returns Result with updated loop or error
   */
  updateTrackPattern(trackName: TrackName, pattern: string): Result<Loop, Error>;

  /**
   * Toggle track mute state
   * @param trackName Track to mute/unmute
   * @returns Updated loop with toggled mute state
   */
  toggleMute(trackName: TrackName): Loop;

  /**
   * Get current loop state
   * @returns Current loop or null if none
   */
  getLoopState(): Loop | null;

  /**
   * Rollback to last working loop state (on error)
   * @returns Restored loop state
   */
  rollbackToLastWorking(): Loop;

  /**
   * Validate Strudel pattern syntax
   * @param pattern Pattern string to validate
   * @returns Validation result with errors/warnings
   */
  validatePattern(pattern: string): PatternValidationResult;
}

// ============================================================================
// PlaybackManager Interface
// ============================================================================

export interface PlaybackManager {
  /**
   * Initialize audio context and Strudel engine
   * @returns Promise that resolves when audio is ready
   * @throws Error if Web Audio API not supported or audio blocked
   */
  initializeAudio(): Promise<void>;

  /**
   * Start playback of loop
   * @param loop Loop to play
   */
  play(loop: Loop): void;

  /**
   * Pause playback (preserves position)
   */
  pause(): void;

  /**
   * Resume playback from paused state
   */
  resume(): void;

  /**
   * Stop playback (resets position)
   */
  stop(): void;

  /**
   * Update pattern for specific track during playback
   * @param trackName Track to update
   * @param pattern New pattern
   */
  updatePattern(trackName: TrackName, pattern: string): void;

  /**
   * Set track mute state
   * @param trackName Track to mute/unmute
   * @param muted Mute state
   */
  setMute(trackName: TrackName, muted: boolean): void;

  /**
   * Get current playback state
   * @returns Playback state object
   */
  getPlaybackState(): PlaybackState;
}

export interface PlaybackState {
  status: PlaybackStatus;
  currentLoop: Loop | null;
  audioContextState: AudioContextState;
}

// ============================================================================
// PatternGenerator Interface
// ============================================================================

export interface PatternGenerator {
  /**
   * Generate initial patterns from natural language description
   * @param description User's loop description
   * @returns Track patterns and metadata
   */
  generateFromDescription(description: string): Promise<{
    metadata: LoopMetadata;
    tracks: Record<TrackName, string>;
    explanation: string;
  }>;

  /**
   * Refine existing pattern based on user feedback
   * @param currentPattern Current pattern for track
   * @param refinement User's refinement request
   * @param trackName Track being refined
   * @param loopContext Full loop context for LLM
   * @returns Refined pattern and explanation
   */
  refinePattern(
    currentPattern: string,
    refinement: string,
    trackName: TrackName,
    loopContext: Loop
  ): Promise<{
    newPattern: string;
    explanation: string;
    metadataChanges?: Partial<LoopMetadata>;
  }>;

  /**
   * Answer user question about loop state
   * @param question User's question
   * @param loopState Current loop state
   * @param conversationHistory Recent conversation
   * @returns Answer string
   */
  answerQuestion(
    question: string,
    loopState: Loop | null,
    conversationHistory: ConversationTurn[]
  ): Promise<string>;

  /**
   * Build system prompt for LLM based on intent and context
   * @param intent Classified intent type
   * @param context Loop context and conversation history
   * @returns Formatted system prompt
   */
  buildSystemPrompt(intent: IntentType, context: Record<string, unknown>): string;
}

// ============================================================================
// PatternValidator Interface
// ============================================================================

export interface PatternValidator {
  /**
   * Validate Strudel pattern syntax
   * @param pattern Pattern string
   * @returns Validation result
   */
  validate(pattern: string): PatternValidationResult;

  /**
   * Parse pattern into AST (if Strudel parser available)
   * @param pattern Pattern string
   * @returns AST or error
   */
  parse(pattern: string): Result<unknown, Error>;

  /**
   * Check pattern complexity score
   * @param pattern Pattern string
   * @returns Complexity score (0-100)
   */
  checkComplexity(pattern: string): number;

  /**
   * Test-evaluate pattern in sandbox
   * @param pattern Pattern string
   * @param timeout Max evaluation time (ms)
   * @returns Success or error
   */
  testEvaluate(pattern: string, timeout?: number): Promise<Result<void, Error>>;
}

// ============================================================================
// StrudelIntegration Interface
// ============================================================================

export interface StrudelIntegration {
  /**
   * Initialize Strudel engine with sample banks
   * @param sampleBanks Array of sample bank names to load
   * @returns Promise that resolves when Strudel is ready
   */
  initializeStrudel(sampleBanks: string[]): Promise<void>;

  /**
   * Evaluate pattern string into compiled pattern
   * @param pattern Strudel pattern string
   * @returns Compiled pattern object
   * @throws Error if pattern evaluation fails
   */
  evaluatePattern(pattern: string): CompiledPattern;

  /**
   * Start playback with compiled patterns
   * @param patterns Compiled patterns for each track
   */
  startPlayback(patterns: Record<TrackName, CompiledPattern>): void;

  /**
   * Stop playback
   */
  stopPlayback(): void;

  /**
   * Set track volume (0-1) - used for muting
   * @param trackName Track identifier
   * @param volume Volume level (0 = muted, 1 = full)
   */
  setTrackVolume(trackName: TrackName, volume: number): void;

  /**
   * Get current Strudel scheduler state
   * @returns Scheduler state info
   */
  getSchedulerState(): {
    isRunning: boolean;
    currentCycle: number;
  };
}

// Opaque type - actual Strudel CompiledPattern structure is internal to Strudel
export interface CompiledPattern {
  // Strudel internal representation - treat as opaque
  __brand: 'CompiledPattern';
}

// ============================================================================
// AudioContextManager Interface
// ============================================================================

export interface AudioContextManager {
  /**
   * Request audio permission from browser (requires user gesture)
   * @returns Promise that resolves when audio context is running
   */
  requestAudioPermission(): Promise<void>;

  /**
   * Get Web Audio API context
   * @returns AudioContext instance
   * @throws Error if AudioContext not supported
   */
  getAudioContext(): AudioContext;

  /**
   * Resume audio context (after suspension)
   * @returns Promise that resolves when context is running
   */
  resumeAudioContext(): Promise<void>;

  /**
   * Get current audio context state
   * @returns Audio context state
   */
  getAudioContextState(): AudioContextState;
}

// ============================================================================
// LLMClient Interface
// ============================================================================

export interface LLMClient {
  /**
   * Generate pattern via LLM API (Claude or GPT)
   * @param prompt User message + system prompt
   * @param options LLM options (temperature, max tokens, etc.)
   * @returns LLM response text
   */
  generatePattern(
    prompt: string,
    options?: LLMOptions
  ): Promise<string>;

  /**
   * Wrap operation with retry logic
   * @param operation Async operation to retry
   * @param maxRetries Max retry attempts (default: 2)
   * @returns Result of operation
   */
  withRetry<T>(
    operation: () => Promise<T>,
    maxRetries?: number
  ): Promise<T>;

  /**
   * Wrap operation with timeout
   * @param operation Async operation
   * @param timeoutMs Timeout in milliseconds (default: 3000)
   * @returns Result of operation
   * @throws Error if timeout exceeded
   */
  withTimeout<T>(
    operation: () => Promise<T>,
    timeoutMs?: number
  ): Promise<T>;
}

export interface LLMOptions {
  temperature?: number;              // 0-1, higher = more creative
  maxTokens?: number;                // Max response length
  systemPrompt?: string;             // System prompt override
  topP?: number;                     // Nucleus sampling parameter
}

// ============================================================================
// Global State Interface (Zustand Store)
// ============================================================================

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
  createLoop: (metadata: LoopMetadata, tracks: Record<TrackName, Track>) => void;
  updateTrackPattern: (trackName: TrackName, pattern: string) => Result<void, Error>;
  toggleMute: (trackName: TrackName) => void;
  setPlaybackState: (state: PlaybackStatus) => void;
  addConversationTurn: (turn: ConversationTurn) => void;
  setError: (error: UserFacingError | null) => void;
  setProcessing: (isProcessing: boolean) => void;
  rollbackToLastWorking: () => void;
  clearHistory: () => void;
}

// ============================================================================
// React Custom Hooks Interfaces
// ============================================================================

export interface UseConversationReturn {
  sendMessage: (message: string) => Promise<void>;
  isProcessing: boolean;
  error: UserFacingError | null;
  conversationHistory: ConversationTurn[];
  clearError: () => void;
}

export interface UsePlaybackReturn {
  play: () => void;
  pause: () => void;
  stop: () => void;
  playbackState: PlaybackStatus;
  isAudioInitialized: boolean;
  initializeAudio: () => Promise<void>;
}

export interface UseLoopStateReturn {
  loop: Loop | null;
  muteState: Record<TrackName, boolean>;
  toggleMute: (trackName: TrackName) => void;
  metadata: LoopMetadata | null;
}

// ============================================================================
// Configuration Types
// ============================================================================

export interface LLMConfig {
  provider: 'claude' | 'openai';
  apiKey: string;                    // Never exposed to client in Phase 0
  baseURL: string;                   // API endpoint
  model: string;                     // Model name (e.g., "claude-3-5-sonnet-20241022")
  timeout: number;                   // Request timeout (ms)
  maxRetries: number;                // Max retry attempts
}

export interface AudioConfig {
  defaultTempo: number;              // Default 100 BPM
  defaultSampleBanks: string[];      // Sample banks to load
  maxPatternComplexity: number;      // Max complexity score (default: 80)
  audioBufferSize: number;           // Web Audio buffer size
}

export interface AppConfig {
  llm: LLMConfig;
  audio: AudioConfig;
  maxConversationHistory: number;    // Max turns to retain (default: 20)
  debounceDelay: number;             // Input debounce delay (ms)
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Deep partial - makes all properties and nested properties optional
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Make specific properties required
 */
export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Omit multiple properties from type
 */
export type OmitMultiple<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
