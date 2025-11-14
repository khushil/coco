# Data Model: Strudel Co-Composer Phase 0

**Branch**: `001-strudel-cocomposer-phase0` | **Date**: 2025-11-14
**Phase**: 1 - Design & Contracts

## Overview

This document defines the core data entities, their relationships, validation rules, and state transitions for the Strudel Co-Composer Phase 0 Prototype. All entities are in-memory only (no database persistence in Phase 0).

---

## Entity Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Loop                                │
│  ─────────────────────────────────────────────────────────  │
│  id: string                                                 │
│  metadata: LoopMetadata                                     │
│  tracks: Record<TrackName, Track>                           │
│  createdAt: Date                                            │
│  lastModified: Date                                         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ 1:3
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                        Track                                │
│  ─────────────────────────────────────────────────────────  │
│  name: TrackName ('drums' | 'bass' | 'chords')              │
│  pattern: string                                            │
│  muted: boolean                                             │
│  lastModified: Date                                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    LoopMetadata                             │
│  ─────────────────────────────────────────────────────────  │
│  tempo: number                                              │
│  key?: string                                               │
│  scale?: string                                             │
│  style: string                                              │
│  complexity?: 'simple' | 'medium' | 'complex'               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 ConversationTurn                            │
│  ─────────────────────────────────────────────────────────  │
│  id: string                                                 │
│  userMessage: string                                        │
│  assistantResponse: string                                  │
│  timestamp: Date                                            │
│  intent: IntentType                                         │
│  affectedTracks: TrackName[]                                │
│  success: boolean                                           │
│  error?: Error                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│             PatternValidationResult                         │
│  ─────────────────────────────────────────────────────────  │
│  isValid: boolean                                           │
│  errors: string[]                                           │
│  warnings?: string[]                                        │
│  validatedPattern?: string                                  │
│  complexityScore?: number                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Entities

### Loop

**Description**: Represents the single musical loop in Phase 0. Contains all musical state including tempo, key, style, and the three fixed tracks.

**TypeScript Definition**:
```typescript
interface Loop {
  id: string;                              // UUID v4
  metadata: LoopMetadata;                  // Musical properties
  tracks: Record<TrackName, Track>;        // 3 fixed tracks: drums, bass, chords
  createdAt: Date;                         // Loop creation timestamp
  lastModified: Date;                      // Last modification timestamp
}
```

**Validation Rules**:
- `id`: Must be valid UUID v4 format
- `metadata`: Must satisfy LoopMetadata validation rules
- `tracks`: Must contain exactly 3 tracks with keys 'drums', 'bass', 'chords'
- `createdAt`: Must be valid Date, cannot be in future
- `lastModified`: Must be >= `createdAt`, updated on every track pattern change

**Relationships**:
- **Has-Many**: 3 Track entities (1:3 relationship, fixed)
- **Has-One**: 1 LoopMetadata entity

**State Transitions**:
```
[Empty] → [Created] → [Modified] → [Modified] → ...
         ↑                                  ↓
         └──────────[Rollback on Error]────┘
```

**Lifecycle**:
1. **Created**: User sends initial description → LLM generates patterns → Loop entity instantiated with 3 tracks
2. **Modified**: User requests refinement → One or more track patterns updated → `lastModified` timestamp updated
3. **Rollback**: Validation fails or error occurs → Previous working Loop state restored from history

**Serialization** (for future phases):
```typescript
function serializeLoop(loop: Loop): string {
  return JSON.stringify({
    id: loop.id,
    metadata: loop.metadata,
    tracks: Object.fromEntries(
      Object.entries(loop.tracks).map(([name, track]) => [
        name,
        { pattern: track.pattern, muted: track.muted }
      ])
    ),
    createdAt: loop.createdAt.toISOString(),
    lastModified: loop.lastModified.toISOString()
  });
}
```

---

### Track

**Description**: Represents one of the three fixed instrumental parts (Drums, Bass, Chords). Each track has a Strudel pattern string, mute state, and modification timestamp.

**TypeScript Definition**:
```typescript
type TrackName = 'drums' | 'bass' | 'chords';

interface Track {
  name: TrackName;                         // Fixed track identifier
  pattern: string;                         // Strudel pattern code
  muted: boolean;                          // Mute state (default: false)
  lastModified: Date;                      // Last pattern update timestamp
}
```

**Validation Rules**:
- `name`: Must be one of 'drums', 'bass', 'chords' (enforced by TypeScript enum)
- `pattern`: Must be non-empty string, max length 2000 characters, must pass PatternValidator
- `muted`: Boolean only
- `lastModified`: Must be valid Date

**Default Patterns** (used when no pattern generated):
```typescript
const DEFAULT_PATTERNS: Record<TrackName, string> = {
  drums: 's("bd ~ sd ~").bank("RolandTR808")',
  bass: 'note("c2 ~ f2 g2").s("sawtooth").lpf(600)',
  chords: 'note("<am7 fmaj7>").voicing().s("piano")'
};
```

**State Transitions**:
```
[Empty/Default] → [Generated] → [Refined] → [Refined] → ...
                                     ↓
                          [Muted] ←→ [Unmuted]
```

**Pattern Update Rules**:
- Pattern updates are atomic: either the entire pattern is replaced or no change occurs
- Invalid patterns trigger rollback to previous working pattern
- Pattern history not stored in Phase 0 (only current + last working state)

**Mute Behavior**:
- Muted tracks still have pattern state (pattern exists but is silenced)
- Mute/unmute takes effect within 1 playback cycle (typically 4 bars)
- Pattern refinements can be applied to muted tracks (update pattern, remain muted)

---

### LoopMetadata

**Description**: High-level musical properties of the loop (tempo, key, style, complexity).

**TypeScript Definition**:
```typescript
interface LoopMetadata {
  tempo: number;                           // BPM (beats per minute)
  key?: string;                            // Musical key (e.g., "Am", "C", "F#m")
  scale?: string;                          // Scale type (e.g., "minor", "major", "dorian")
  style: string;                           // Style description (e.g., "chill lo-fi", "techno")
  complexity?: 'simple' | 'medium' | 'complex';  // Pattern complexity level
}
```

**Validation Rules**:
- `tempo`: Number between 40 and 200 (reasonable BPM range), default: 100
- `key`: Optional string matching regex `^[A-G][#b]?[m]?$` (e.g., "Am", "C#", "Bb")
- `scale`: Optional string, one of: "major", "minor", "dorian", "phrygian", "lydian", "mixolydian", "locrian", "chromatic"
- `style`: Non-empty string, max length 100 characters
- `complexity`: Optional enum, one of 'simple', 'medium', 'complex'

**Derived Properties**:
```typescript
function estimateComplexity(tracks: Record<TrackName, Track>): 'simple' | 'medium' | 'complex' {
  // Calculate based on pattern analysis
  const totalEvents = Object.values(tracks)
    .map(t => countPatternEvents(t.pattern))
    .reduce((sum, count) => sum + count, 0);

  if (totalEvents < 20) return 'simple';
  if (totalEvents < 50) return 'medium';
  return 'complex';
}
```

**Update Triggers**:
- Metadata updates when user requests tempo change, key change, or mood shift
- Complexity automatically recalculated when patterns change (can be overridden)

---

### ConversationTurn

**Description**: Represents one exchange in the user-assistant dialogue. Tracks user input, assistant response, intent classification, affected tracks, and success status.

**TypeScript Definition**:
```typescript
type IntentType = 'creation' | 'refinement' | 'question' | 'control';

interface ConversationTurn {
  id: string;                              // UUID v4
  userMessage: string;                     // User input text
  assistantResponse: string;               // Assistant response text
  timestamp: Date;                         // Turn timestamp
  intent: IntentType;                      // Classified intent
  affectedTracks: TrackName[];             // Tracks modified in this turn
  success: boolean;                        // Whether turn succeeded
  error?: Error;                           // Error if turn failed
}
```

**Intent Classification**:
- **creation**: Initial loop creation ("Make a chill lo-fi loop at 80 BPM")
- **refinement**: Pattern modification ("Make the drums less busy", "Add more swing")
- **question**: Informational query ("What's the tempo?", "What did you just change?")
- **control**: Playback/mute control ("Stop playback", "Mute the bass")

**Validation Rules**:
- `id`: Valid UUID v4
- `userMessage`: Non-empty string, max 1000 characters
- `assistantResponse`: Non-empty string, max 5000 characters
- `timestamp`: Valid Date
- `intent`: One of IntentType enum values
- `affectedTracks`: Array of TrackName values (empty for questions/control)
- `success`: Boolean
- `error`: Optional Error object if success is false

**Conversation History Management**:
```typescript
// Limit history to last 20 turns (prevent unbounded memory growth)
function addConversationTurn(
  history: ConversationTurn[],
  turn: ConversationTurn
): ConversationTurn[] {
  const newHistory = [...history, turn];
  return newHistory.slice(-20);  // Keep only last 20 turns
}
```

**Usage in LLM Prompts**:
Recent conversation turns provide context for LLM:
```typescript
function buildLLMContext(history: ConversationTurn[]): string {
  return history.slice(-5)  // Last 5 turns
    .map(turn => `User: ${turn.userMessage}\nAssistant: ${turn.assistantResponse}`)
    .join('\n\n');
}
```

---

### PatternValidationResult

**Description**: Represents the outcome of Strudel pattern validation. Contains validation status, errors, warnings, and complexity score.

**TypeScript Definition**:
```typescript
interface PatternValidationResult {
  isValid: boolean;                        // Overall validation status
  errors: string[];                        // Validation errors (empty if valid)
  warnings?: string[];                     // Optional warnings (e.g., "Pattern is very complex")
  validatedPattern?: string;               // Sanitized/normalized pattern (if valid)
  complexityScore?: number;                // Pattern complexity score (0-100)
}
```

**Validation Stages** (from research.md):
1. **Schema Validation**: Check JSON structure from LLM response
2. **Syntax Validation**: Parse Strudel syntax, check allowlist
3. **Complexity Validation**: Estimate computational cost
4. **Test Evaluation**: Attempt evaluation in sandbox

**Error Types**:
```typescript
type ValidationErrorType =
  | 'SYNTAX_ERROR'          // Invalid Strudel syntax
  | 'COMPLEXITY_ERROR'      // Pattern too complex
  | 'SECURITY_ERROR'        // Pattern contains disallowed functions
  | 'EVALUATION_ERROR'      // Pattern fails test evaluation
  | 'SCHEMA_ERROR';         // LLM response doesn't match schema

interface ValidationError {
  type: ValidationErrorType;
  message: string;
  position?: number;        // Character position of error (if applicable)
  suggestion?: string;      // Suggested fix
}
```

**Complexity Scoring**:
```typescript
function calculateComplexityScore(pattern: string): number {
  let score = 0;

  // Count events per cycle (approximate)
  const events = pattern.match(/[\w"']+/g)?.length ?? 0;
  score += events * 2;

  // Count nested structures
  const nestingDepth = pattern.split('').reduce((depth, char) => {
    if (char === '(' || char === '[') return depth + 1;
    if (char === ')' || char === ']') return depth - 1;
    return depth;
  }, 0);
  score += nestingDepth * 5;

  // Count function calls
  const functionCalls = pattern.match(/\w+\(/g)?.length ?? 0;
  score += functionCalls * 3;

  return Math.min(score, 100);  // Cap at 100
}
```

**Validation Thresholds**:
- Complexity score > 80: Reject (too complex for stable playback)
- Complexity score 60-80: Warning (may impact performance)
- Complexity score < 60: Pass

---

## State Management Schema (Zustand)

**Global State Structure**:
```typescript
interface GlobalState {
  // Core loop state (single source of truth)
  loop: Loop | null;                       // null before first loop created

  // Conversation history
  conversationHistory: ConversationTurn[]; // Last 20 turns

  // Playback state
  playbackState: 'playing' | 'paused' | 'stopped';

  // UI state
  isProcessing: boolean;                   // True during LLM request
  error: UserFacingError | null;           // Current error (null if none)

  // Track mute state (separate for quick toggling)
  muteState: Record<TrackName, boolean>;   // Synced with loop.tracks[].muted

  // State history (for rollback)
  lastWorkingLoop: Loop | null;            // Previous working state

  // Actions (state mutations)
  createLoop: (metadata: LoopMetadata, tracks: Record<TrackName, Track>) => void;
  updateTrackPattern: (trackName: TrackName, pattern: string) => Result<void, Error>;
  toggleMute: (trackName: TrackName) => void;
  setPlaybackState: (state: 'playing' | 'paused' | 'stopped') => void;
  addConversationTurn: (turn: ConversationTurn) => void;
  setError: (error: UserFacingError | null) => void;
  setProcessing: (isProcessing: boolean) => void;
  rollbackToLastWorking: () => void;
}
```

**State Update Rules**:
1. All updates are immutable (using Immer middleware)
2. `lastWorkingLoop` is snapshot before each pattern update
3. Rollback restores `lastWorkingLoop` to `loop`
4. `conversationHistory` limited to 20 most recent turns
5. `muteState` is synced with `loop.tracks[].muted` on every update

---

## Validation Schemas (Zod)

For runtime validation of entities, use Zod schemas:

```typescript
import { z } from 'zod';

// TrackName enum
const TrackNameSchema = z.enum(['drums', 'bass', 'chords']);

// Track schema
const TrackSchema = z.object({
  name: TrackNameSchema,
  pattern: z.string().min(1).max(2000),
  muted: z.boolean(),
  lastModified: z.date()
});

// LoopMetadata schema
const LoopMetadataSchema = z.object({
  tempo: z.number().min(40).max(200),
  key: z.string().regex(/^[A-G][#b]?[m]?$/).optional(),
  scale: z.enum(['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'chromatic']).optional(),
  style: z.string().min(1).max(100),
  complexity: z.enum(['simple', 'medium', 'complex']).optional()
});

// Loop schema
const LoopSchema = z.object({
  id: z.string().uuid(),
  metadata: LoopMetadataSchema,
  tracks: z.record(TrackNameSchema, TrackSchema),
  createdAt: z.date(),
  lastModified: z.date()
});

// ConversationTurn schema
const IntentTypeSchema = z.enum(['creation', 'refinement', 'question', 'control']);

const ConversationTurnSchema = z.object({
  id: z.string().uuid(),
  userMessage: z.string().min(1).max(1000),
  assistantResponse: z.string().min(1).max(5000),
  timestamp: z.date(),
  intent: IntentTypeSchema,
  affectedTracks: z.array(TrackNameSchema),
  success: z.boolean(),
  error: z.instanceof(Error).optional()
});

// PatternValidationResult schema
const PatternValidationResultSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()).optional(),
  validatedPattern: z.string().optional(),
  complexityScore: z.number().min(0).max(100).optional()
});
```

**Usage**:
```typescript
// Validate Loop entity
const validationResult = LoopSchema.safeParse(loopData);
if (!validationResult.success) {
  console.error('Invalid loop:', validationResult.error);
}
```

---

## Entity Relationships Summary

| Entity | Relationship | Cardinality | Description |
|--------|--------------|-------------|-------------|
| Loop | → LoopMetadata | 1:1 | Loop has one metadata object |
| Loop | → Track | 1:3 | Loop has exactly 3 tracks (fixed) |
| GlobalState | → Loop | 1:0..1 | GlobalState may have 0 or 1 loop (null before creation) |
| GlobalState | → ConversationTurn | 1:N | GlobalState has array of conversation turns (max 20 retained) |

---

## Data Flow Patterns

### Loop Creation Flow
```
User Input → ConversationManager → LLM API → PatternGenerator
  → PatternValidator (validate all 3 patterns)
  → LoopStateManager.createLoop(metadata, tracks)
  → GlobalState.loop = new Loop(...)
  → PlaybackManager.play(loop)
```

### Pattern Refinement Flow
```
User Input → ConversationManager → LLM API → PatternGenerator.refinePattern(currentPattern, refinement)
  → PatternValidator.validate(newPattern)
  → GlobalState.lastWorkingLoop = current loop (snapshot)
  → LoopStateManager.updateTrackPattern(trackName, newPattern)
  → GlobalState.loop.tracks[trackName].pattern = newPattern
  → GlobalState.loop.lastModified = now
  → PlaybackManager.updatePattern(trackName, newPattern)
```

### Rollback on Error Flow
```
Validation Error / LLM Error
  → LoopStateManager.rollbackToLastWorking()
  → GlobalState.loop = GlobalState.lastWorkingLoop (restore snapshot)
  → GlobalState.error = user-friendly error message
  → PlaybackManager continues with restored loop
```

---

## Index & Performance Considerations

Since Phase 0 uses in-memory state (no database), indexing is N/A. However, for future phases:

**Recommended Indexes** (when adding persistence):
- `Loop.id` (Primary Key, UUID)
- `Loop.createdAt` (for time-based queries)
- `ConversationTurn.timestamp` (for conversation history retrieval)
- `Track.name` (for track lookups, though fixed set in Phase 0)

**Query Patterns**:
- Get current loop: O(1) direct access to `GlobalState.loop`
- Get recent conversation turns: O(1) slice of `conversationHistory` array
- Get track by name: O(1) object property access `loop.tracks[trackName]`

**Memory Footprint Estimate**:
- Loop entity: ~2 KB (3 patterns × ~500 bytes average + metadata)
- ConversationTurn: ~500 bytes (user message + assistant response)
- 20 conversation turns: ~10 KB
- Total core state: ~15 KB (well within 200MB heap constraint)

---

## Future Phase Considerations

**Phase 1+ Enhancements**:
- **Multiple Loops**: Extend Loop to support multiple sections, arrangement timeline
- **Persistence**: Add database schema (PostgreSQL), serialize/deserialize methods
- **Versioning**: Track pattern history, enable undo/redo
- **Collaboration**: Prepare for CRDT-based multi-user editing (track authorship, timestamps)
- **More Tracks**: Extend TrackName enum beyond 3 fixed tracks

**Backward Compatibility**:
- Current Loop schema is forward-compatible (can add optional fields)
- Serialization format (JSON) can be versioned with `schemaVersion` field
- Track array can replace fixed Record in future without breaking existing patterns

---

**Status**: Data model complete and ready for Phase 1 contract generation.
