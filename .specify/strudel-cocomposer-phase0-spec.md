# Feature Specification: Strudel Co-Composer Phase 0 Prototype

**Project Name**: Strudel Co-Composer
**Phase**: 0 - Conversational Loop Prototype
**Created**: 2025-11-14
**Status**: Draft
**Owner**: Khushil Dep (khushil.dep@gmail.com)
**Version**: 1.0.0

---

## Executive Summary

The Strudel Co-Composer Phase 0 Prototype is a minimal but end-to-end conversational music collaborator that allows users to describe musical ideas in natural language, hear generated loops, and refine them through conversation. This specification translates the Phase 0 PRD into actionable technical requirements, architectural decisions, and implementation guidance.

**Core Value Proposition**: Enable musicians and creators to explore musical ideas through natural conversation, removing the barrier of traditional music notation or DAW complexity while maintaining the expressive power of pattern-based music creation.

---

## User Scenarios & Testing

### User Story 1 - Initial Loop Creation from Natural Language (Priority: P1)

A user opens the application and describes a musical idea in plain language (e.g., "Make a chill lo-fi loop at 80 BPM with dusty drums and a simple bass line"). The system generates a coherent, playable loop matching the description and begins playback automatically, with a brief explanation of what was created.

**Why this priority**: This is the foundational interaction. Without this working, the entire product concept fails. It validates whether conversational music generation feels natural and produces musically useful results.

**Independent Test**: Can be fully tested by entering a text description and receiving a playable loop. Success means the loop matches the requested tempo, style, and instrumentation, and the user can hear it play continuously.

**Acceptance Scenarios**:

1. **Given** the application is loaded with an empty session, **When** user enters "Make a chill lo-fi loop at 80 BPM", **Then** system generates a loop with tempo set to 80 BPM, stylistically appropriate drum and bass patterns, plays automatically, and displays pattern view
2. **Given** the application is loaded, **When** user enters "Create a techno beat at 128 BPM with kicks and hi-hats", **Then** system generates a techno-style loop at 128 BPM with kick drum and hi-hat patterns, begins playback, and shows track assignments
3. **Given** the application is loaded, **When** user enters a vague request like "make something groovy", **Then** system makes reasonable defaults (e.g., 100 BPM, funk-style patterns) and explains the choices made
4. **Given** the application is loaded, **When** user enters a request with conflicting requirements, **Then** system asks clarifying questions before generating the loop

---

### User Story 2 - Iterative Loop Refinement (Priority: P1)

Given an existing loop, the user issues targeted refinement commands (e.g., "Make the drums less busy", "Add more swing", "Simplify the bass line"). The system modifies the specific aspect requested while preserving other elements, explains the change, and the updated loop plays immediately.

**Why this priority**: This is the second core interaction that validates the conversational refinement model. It proves users can iteratively shape their musical ideas through dialogue.

**Independent Test**: Can be tested by first creating a loop (Story 1), then issuing 3-5 sequential refinement commands. Success means each change is audible, directional (aligned with intent), and doesn't break unrelated tracks.

**Acceptance Scenarios**:

1. **Given** a playing loop with busy drum pattern, **When** user says "make the drums less busy", **Then** drum pattern is simplified (fewer hits), bass and chords remain unchanged, user hears the difference within one loop cycle
2. **Given** a playing loop, **When** user says "add swing to the rhythm", **Then** timing of drum hits is adjusted to create swing feel, assistant explains what changed (e.g., "I shifted hi-hat timing for a more relaxed groove")
3. **Given** a playing loop, **When** user says "simplify the bass", **Then** bass pattern reduces note density or rhythmic complexity, other tracks unaffected
4. **Given** a playing loop with 3 active tracks, **When** user says "make it less busy" without specifying track, **Then** system either asks which track or applies global simplification and states the assumption

---

### User Story 3 - Track Mute/Unmute Control (Priority: P2)

The user can mute individual tracks (drums, bass, chords) to isolate parts or reduce complexity, and unmute them later. Mute state is immediately audible and visually indicated in the UI.

**Why this priority**: Essential for musical exploration and debugging. Users need to isolate tracks to understand how the loop is constructed. Lower priority than creation/refinement because it's a utility feature.

**Independent Test**: Can be tested by creating a loop with all 3 tracks active, muting each track individually, verifying silence, then unmuting. Success means immediate audio response and clear visual feedback.

**Acceptance Scenarios**:

1. **Given** a playing loop with drums, bass, and chords active, **When** user mutes drums, **Then** drum track becomes silent within 1 playback cycle, visual indicator shows drums muted, bass and chords continue playing
2. **Given** a loop with drums muted, **When** user unmutes drums, **Then** drums become audible within 1 playback cycle, visual indicator shows drums active
3. **Given** a playing loop, **When** user mutes all three tracks, **Then** playback continues but is silent, visual indicators show all tracks muted
4. **Given** a muted track, **When** user issues refinement command for that track (e.g., "make drums busier" while drums are muted), **Then** system updates the pattern but maintains mute state, user can unmute to hear changes

---

### User Story 4 - Pattern Inspection and Copy (Priority: P2)

The user can view the Strudel pattern code for each track in a read-only pattern view, understand the current musical state, and manually copy pattern text for use in external tools or learning.

**Why this priority**: Important for advanced users and learning, but not critical for basic functionality. Enables users to understand the underlying patterns and reuse them elsewhere.

**Independent Test**: Can be tested by creating a loop, opening pattern view, and verifying each track's pattern is displayed and copyable. Success means patterns are accurate, labeled clearly, and can be copied to clipboard.

**Acceptance Scenarios**:

1. **Given** a playing loop, **When** user opens pattern view, **Then** all three track patterns are displayed with clear labels (Drums, Bass, Chords), formatted as valid Strudel code
2. **Given** pattern view is open, **When** user selects and copies drum pattern text, **Then** text is copied to clipboard and can be pasted into external editor
3. **Given** a loop where only drums and bass are active (chords silent), **When** user opens pattern view, **Then** chords section shows empty or default pattern, drums and bass show active patterns
4. **Given** pattern view is open, **When** user makes a refinement request, **Then** pattern view updates to reflect new patterns immediately after change is applied

---

### User Story 5 - Playback Control (Priority: P1)

The user can start, pause, and resume playback of the loop at any time. Playback state is clearly indicated, and the loop repeats continuously until stopped.

**Why this priority**: Fundamental control. Users must be able to start/stop audio to evaluate their work. Critical usability requirement.

**Independent Test**: Can be tested by creating a loop, pausing playback, resuming, and verifying audio responds correctly. Success means immediate response (<50ms latency) and clear state indication.

**Acceptance Scenarios**:

1. **Given** a loop has been created and is playing, **When** user clicks pause, **Then** playback stops within 50ms, visual indicator shows paused state, loop position is preserved
2. **Given** a paused loop, **When** user clicks play, **Then** playback resumes from the beginning of the loop within 50ms, visual indicator shows playing state
3. **Given** a playing loop, **When** user issues a refinement command, **Then** playback continues during processing (optional: shows loading state), then smoothly transitions to updated pattern
4. **Given** a loop is playing, **When** user stops playback and immediately requests a change, **Then** change is processed, playback remains stopped until user manually resumes

---

### User Story 6 - View Loop Metadata (Priority: P3)

The user can view core loop information (tempo, key/scale, style description) in a persistent display area. Metadata updates when conversational changes affect these properties.

**Why this priority**: Nice-to-have for context, but not critical for core workflow. Users can infer tempo and style from listening, but explicit display improves clarity.

**Independent Test**: Can be tested by creating loops with different tempos and styles, verifying metadata display matches request and updates with refinements. Success means accurate display of tempo, key (if applicable), and style.

**Acceptance Scenarios**:

1. **Given** a loop at 80 BPM in A minor, **When** user views metadata panel, **Then** displays "80 BPM, A minor, chill lo-fi"
2. **Given** a loop at 120 BPM, **When** user says "slow this down to 90 BPM", **Then** metadata updates to show "90 BPM", playback tempo changes accordingly
3. **Given** a loop in C major, **When** user says "make this darker", **Then** system might shift to C minor, metadata updates to reflect new key
4. **Given** a newly created loop, **When** metadata is incomplete (e.g., no clear tonal center), **Then** displays available info (tempo) and omits unavailable fields gracefully

---

### User Story 7 - Conversational Clarification (Priority: P2)

The user can ask simple questions about the current loop state (e.g., "What's the tempo?", "What did you just change?") and receive clear, concise answers tied to the loop state and recent actions.

**Why this priority**: Enhances conversational naturalness and helps users understand the system's behavior. Not critical for basic operation but important for user confidence.

**Independent Test**: Can be tested by creating a loop, making changes, and asking questions about state and history. Success means accurate, contextual answers.

**Acceptance Scenarios**:

1. **Given** a loop at 100 BPM, **When** user asks "what's the tempo?", **Then** system responds "The current tempo is 100 BPM"
2. **Given** user just simplified drum pattern, **When** user asks "what did you just change?", **Then** system explains "I reduced the drum pattern complexity by removing some off-beat hi-hat hits"
3. **Given** a loop in G minor, **When** user asks "what key is this in?", **Then** system responds "This loop is in G minor"
4. **Given** a loop with muted bass, **When** user asks "why can't I hear the bass?", **Then** system responds "The bass track is currently muted. Would you like me to unmute it?"

---

### Edge Cases

#### Conversational Input Edge Cases
- **What happens when user input is gibberish or non-musical?** System should politely ask for clarification or indicate it cannot interpret the request
- **What happens when user requests impossible combinations?** (e.g., "make drums both busier and simpler") System asks which direction to take or explains the conflict
- **What happens when user references tracks that don't exist?** (e.g., "add a guitar track") System explains Phase 0 limitation of 3 fixed tracks
- **What happens with extremely long user messages?** System extracts key musical intent or asks user to simplify

#### Pattern Generation Edge Cases
- **What happens when LLM generates invalid Strudel syntax?** System validates before evaluation, falls back to last working pattern, informs user
- **What happens when LLM response times out?** System shows loading state, implements retry logic (up to 2 retries), then shows error with last working state preserved
- **What happens when pattern is too complex for stable playback?** System detects performance issues, simplifies pattern, or warns user

#### Playback Edge Cases
- **What happens when browser audio context is blocked?** System shows clear message requiring user gesture to enable audio, provides "Enable Audio" button
- **What happens during audio glitches or dropouts?** System logs error, attempts to restart playback, maintains pattern state
- **What happens when switching tabs/minimizing browser?** Playback continues (browser-dependent), or system handles visibility change gracefully

#### State Management Edge Cases
- **What happens when user refreshes page mid-session?** Session is lost (acceptable for Phase 0), user sees empty state
- **What happens when multiple rapid refinement requests are made?** System queues requests, processes sequentially, shows loading states
- **What happens when conflicting requests are made in quick succession?** System processes in order or batches and resolves conflicts

#### Track Mute Edge Cases
- **What happens when all tracks are muted?** Playback continues silently, user can unmute any track
- **What happens when user requests changes to muted tracks?** Pattern updates but remains muted, user must unmute to hear
- **What happens when conversational command implies unmuting?** (e.g., "let me hear the bass") System unmutes bass track automatically

---

## Requirements

### Functional Requirements

#### Loop Creation & Management
- **FR-001**: System MUST accept natural language text input describing musical ideas (tempo, style, mood, instrumentation)
- **FR-002**: System MUST generate valid Strudel patterns for up to 3 tracks (Drums, Bass, Chords) from user descriptions
- **FR-003**: System MUST maintain a single in-memory loop session representing the current musical state
- **FR-004**: System MUST validate all generated Strudel patterns before evaluation to prevent runtime errors
- **FR-005**: System MUST preserve last working loop state when errors occur during pattern generation or evaluation
- **FR-006**: System MUST support loop metadata including tempo (BPM), optional key/scale, and style description

#### Conversational Interaction
- **FR-007**: System MUST interpret iterative refinement commands targeting specific tracks or global attributes (density, swing, complexity, feel)
- **FR-008**: System MUST distinguish between additive changes (add elements), subtractive changes (remove/simplify), and transformative changes (replace pattern)
- **FR-009**: System MUST provide natural language explanations for all pattern changes, including what changed and musical rationale
- **FR-010**: System MUST handle ambiguous requests by either asking clarifying questions or making reasonable assumptions and stating them explicitly
- **FR-011**: System MUST answer simple questions about loop state (tempo, key, recent changes, track status)

#### Playback & Audio
- **FR-012**: System MUST provide continuous loop playback using Strudel audio engine
- **FR-013**: System MUST provide play, pause, and resume playback controls with <50ms response latency
- **FR-014**: System MUST apply pattern changes to playback within 1 loop cycle (typically 4 bars)
- **FR-015**: System MUST handle browser audio context initialization and restrictions (requires user gesture)
- **FR-016**: System MUST use default Strudel sound palette and curated community sample banks for audio output
- **FR-017**: System MUST maintain stable playback for 3-track loops on mid-range hardware without dropouts

#### Track Control
- **FR-018**: System MUST provide independent mute/unmute controls for each track (Drums, Bass, Chords)
- **FR-019**: System MUST apply mute state changes within 1 playback cycle
- **FR-020**: System MUST display visual indicators for mute state per track
- **FR-021**: System MUST maintain pattern state for muted tracks (patterns exist but are silenced)

#### Pattern Visibility
- **FR-022**: System MUST display current Strudel pattern code for all tracks in a read-only view
- **FR-023**: System MUST label patterns clearly by track name
- **FR-024**: System MUST allow manual copy of pattern text to clipboard
- **FR-025**: System MUST update pattern view in real-time when patterns change

#### Error Handling & Resilience
- **FR-026**: System MUST handle LLM API timeouts with retry logic (max 2 retries) and graceful degradation
- **FR-027**: System MUST detect and reject invalid Strudel syntax before evaluation
- **FR-028**: System MUST provide actionable error messages to users (e.g., "The drum pattern couldn't be generated. Try a simpler description.")
- **FR-029**: System MUST never crash; all errors should be caught and handled with user feedback
- **FR-030**: System MUST log all errors with context (session ID, user input, LLM response, stack trace)

#### Performance & Responsiveness
- **FR-031**: System MUST complete full conversational turn (user input → pattern generation → playback update) within 5 seconds (95th percentile)
- **FR-032**: System MUST complete LLM API calls within 3 seconds (95th percentile)
- **FR-033**: System MUST complete pattern validation and state updates within 100ms
- **FR-034**: System MUST debounce rapid user inputs to prevent API flooding

### Non-Functional Requirements

#### Usability
- **NFR-001**: Application MUST be understandable to users without prior Strudel or music coding knowledge
- **NFR-002**: Users MUST obtain a recognizable loop within 3-5 conversational turns
- **NFR-003**: All UI controls MUST be keyboard-accessible (tab navigation, enter to activate)
- **NFR-004**: Pattern view MUST be screen-reader friendly with ARIA labels
- **NFR-005**: Application MUST support reduced motion preferences (disable animations if requested)

#### Reliability
- **NFR-006**: System MUST maintain 99% uptime for client-side functionality (excluding external API dependencies)
- **NFR-007**: System MUST handle LLM API failures gracefully with clear user communication
- **NFR-008**: System MUST validate all external data (LLM responses, user inputs) at boundaries

#### Performance
- **NFR-009**: Application MUST load and be interactive within 3 seconds on broadband connections
- **NFR-010**: Memory usage MUST not exceed 200MB heap for core application logic (excluding audio buffers)
- **NFR-011**: Pattern evaluation MUST not block UI thread (use Web Workers if needed)
- **NFR-012**: Application MUST support 10+ minutes of continuous playback without memory leaks

#### Security & Privacy
- **NFR-013**: All user text inputs MUST be sanitized to prevent XSS attacks
- **NFR-014**: Pattern strings MUST be validated against Strudel syntax allowlist before evaluation
- **NFR-015**: No user data MUST be stored beyond session lifetime in Phase 0
- **NFR-016**: LLM API calls MUST not include personally identifiable information
- **NFR-017**: Application MUST pass npm audit with zero high/critical vulnerabilities

#### Observability
- **NFR-018**: System MUST log all key events (user messages, LLM requests/responses, pattern changes, errors) with structured JSON format
- **NFR-019**: System MUST track response time metrics for all async operations
- **NFR-020**: System MUST provide development mode with full pattern generation chain visibility

#### Browser Compatibility
- **NFR-021**: Application MUST support latest 2 versions of Chrome, Firefox, Safari, Edge
- **NFR-022**: Application MUST gracefully degrade on browsers without Web Audio API support

### Key Entities

#### Loop
- Represents the single musical section in Phase 0
- Attributes: tempo (BPM), key/scale (optional), style description, creation timestamp
- Contains: 3 Track entities
- Lifecycle: Created from initial user description, modified through conversation, exists only in session memory

#### Track
- Represents one of the three fixed instrumental parts (Drums, Bass, Chords)
- Attributes: name (string), pattern (Strudel code string), mute state (boolean), last modified timestamp
- Belongs to: Loop (1:1 relationship, 3 tracks per loop)
- Lifecycle: Initialized with loop creation, pattern updated through conversation, mute state toggled by user

#### ConversationTurn
- Represents one exchange in the user-assistant dialogue
- Attributes: user message, assistant response, timestamp, intent classification, affected tracks, success/failure status
- Relationships: References specific Loop and Track modifications
- Lifecycle: Created on each user input, immutable once created, stored in session history

#### PatternValidationResult
- Represents the outcome of Strudel syntax validation
- Attributes: isValid (boolean), errors (array of error messages), warnings (optional), validated pattern (string)
- Lifecycle: Created before each pattern evaluation, short-lived (validation result used immediately)

#### LoopMetadata
- Represents high-level musical properties
- Attributes: tempo (number), key (optional string), scale (optional string), mood/style (string), complexity level (enum: simple/medium/complex)
- Belongs to: Loop
- Lifecycle: Initialized with loop, updated when conversational changes affect these properties

---

## Solution Architecture

### High-Level Architecture

The Strudel Co-Composer follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                    User Interface Layer                 │
│  (React Components, Chat UI, Playback Controls, Pattern View) │
└───────────────────┬─────────────────────────────────────┘
                    │
┌───────────────────▼─────────────────────────────────────┐
│              Application Services Layer                 │
│  (Conversation Manager, Loop State Manager, Playback Manager) │
└───────────┬──────────────────────────┬──────────────────┘
            │                          │
┌───────────▼──────────┐   ┌───────────▼──────────────────┐
│  Pattern Generation  │   │   Audio Playback Engine      │
│      Subsystem       │   │   (Strudel Integration)      │
│  (LLM Integration,   │   │                              │
│   Validation)        │   │                              │
└──────────────────────┘   └──────────────────────────────┘
            │
┌───────────▼──────────────────────────────────────────────┐
│              External Services Layer                     │
│  (LLM API - Claude/GPT, Strudel Library, Sample Banks)   │
└──────────────────────────────────────────────────────────┘
```

### Component Responsibilities

#### 1. User Interface Layer
- **ChatInterface Component**: Handles user text input, displays conversation history, shows assistant responses
- **PlaybackControls Component**: Play/pause buttons, visual playback state indicator
- **TrackMixer Component**: Mute/unmute controls for each track, visual mute state indicators
- **PatternView Component**: Read-only display of Strudel patterns, copy-to-clipboard functionality
- **MetadataPanel Component**: Displays tempo, key, style information
- **ErrorDisplay Component**: Shows user-friendly error messages and recovery actions

**Technology**: React 18+ with TypeScript, styled-components or Tailwind CSS for styling

#### 2. Application Services Layer

##### ConversationManager
- **Responsibility**: Orchestrates user input processing, LLM communication, and response handling
- **Key Methods**:
  - `processUserMessage(message: string): Promise<ConversationTurn>`
  - `classifyIntent(message: string): IntentType` (creation, refinement, question, control)
  - `generateLLMPrompt(message: string, loopState: Loop): string`
  - `parseLLMResponse(response: string): PatternChangeRequest`
  - `handleError(error: Error, context: object): UserFacingError`

##### LoopStateManager
- **Responsibility**: Manages the single loop state, validates changes, maintains history
- **Key Methods**:
  - `createLoop(description: LoopMetadata): Loop`
  - `updateTrackPattern(trackName: string, pattern: string): Result<Loop, Error>`
  - `toggleMute(trackName: string): Loop`
  - `getLoopState(): Loop`
  - `rollbackToLastWorking(): Loop`
  - `validatePattern(pattern: string): PatternValidationResult`

##### PlaybackManager
- **Responsibility**: Controls audio playback, integrates with Strudel, manages audio context
- **Key Methods**:
  - `initializeAudio(): Promise<void>`
  - `play(loop: Loop): void`
  - `pause(): void`
  - `updatePattern(trackName: string, pattern: string): void`
  - `setMute(trackName: string, muted: boolean): void`
  - `getPlaybackState(): PlaybackState`

#### 3. Pattern Generation Subsystem

##### LLMClient
- **Responsibility**: Handles communication with LLM API (Claude or GPT)
- **Key Methods**:
  - `generatePattern(prompt: string, systemPrompt: string): Promise<string>`
  - `withRetry(operation: () => Promise<T>, maxRetries: number): Promise<T>`
  - `withTimeout(operation: () => Promise<T>, timeoutMs: number): Promise<T>`

##### PatternGenerator
- **Responsibility**: Converts natural language to Strudel patterns, validates syntax
- **Key Methods**:
  - `generateFromDescription(description: string): Promise<TrackPatterns>`
  - `refinePattern(currentPattern: string, refinement: string, trackName: string): Promise<string>`
  - `validateStrudelSyntax(pattern: string): PatternValidationResult`
  - `buildSystemPrompt(intent: IntentType, context: Loop): string`

##### PatternValidator
- **Responsibility**: Validates Strudel pattern syntax before evaluation
- **Key Methods**:
  - `validate(pattern: string): ValidationResult`
  - `parse(pattern: string): AST | Error`
  - `checkComplexity(pattern: string): ComplexityScore`

#### 4. Audio Playback Engine

##### StrudelIntegration
- **Responsibility**: Wraps Strudel library, manages sound palette, handles audio rendering
- **Key Methods**:
  - `initializeStrudel(sampleBanks: string[]): Promise<void>`
  - `evaluatePattern(pattern: string): CompiledPattern`
  - `startPlayback(patterns: Record<string, CompiledPattern>): void`
  - `stopPlayback(): void`
  - `setTrackVolume(trackName: string, volume: number): void` (for mute implementation)

##### AudioContextManager
- **Responsibility**: Manages browser Web Audio API context, handles permissions
- **Key Methods**:
  - `requestAudioPermission(): Promise<void>`
  - `getAudioContext(): AudioContext`
  - `resumeAudioContext(): Promise<void>`

### Data Flow

#### 1. Initial Loop Creation Flow
```
User Input ("Make a chill lo-fi loop at 80 BPM")
  ↓
ConversationManager.processUserMessage()
  ↓
ConversationManager.classifyIntent() → "creation"
  ↓
ConversationManager.generateLLMPrompt() → constructs prompt with Strudel examples
  ↓
LLMClient.generatePattern() → calls LLM API
  ↓
PatternGenerator.validateStrudelSyntax() → ensures valid patterns
  ↓
LoopStateManager.createLoop() → creates Loop entity with 3 tracks
  ↓
PlaybackManager.play() → starts Strudel playback
  ↓
UI Updates → displays patterns, metadata, playback controls
```

#### 2. Refinement Flow
```
User Input ("Make the drums less busy")
  ↓
ConversationManager.processUserMessage()
  ↓
ConversationManager.classifyIntent() → "refinement"
  ↓
ConversationManager.parseLLMResponse() → extracts affected track ("drums") and change type
  ↓
PatternGenerator.refinePattern(currentDrumPattern, "less busy", "drums")
  ↓
LLMClient.generatePattern() → generates refined drum pattern
  ↓
PatternValidator.validate() → checks syntax
  ↓
LoopStateManager.updateTrackPattern("drums", newPattern)
  ↓
PlaybackManager.updatePattern("drums", newPattern) → updates audio immediately
  ↓
UI Updates → shows new pattern, assistant explanation
```

#### 3. Error Handling Flow
```
Pattern Generation Error (e.g., LLM timeout or invalid syntax)
  ↓
PatternValidator.validate() → returns errors
  ↓
LoopStateManager.rollbackToLastWorking() → preserves working state
  ↓
ConversationManager.handleError() → creates user-friendly message
  ↓
UI ErrorDisplay → shows message: "Couldn't update the drums. The previous pattern is still playing. Try a different description."
```

### State Management

#### Global State (React Context or Zustand)
```typescript
interface GlobalState {
  loop: Loop | null;
  conversationHistory: ConversationTurn[];
  playbackState: 'playing' | 'paused' | 'stopped';
  isProcessing: boolean;
  error: UserFacingError | null;
  muteState: Record<TrackName, boolean>;
}
```

#### State Mutations
- All state changes go through LoopStateManager
- Immutable updates using immer or similar
- State changes trigger React re-renders via context/zustand

### API Integration

#### LLM API Integration (Claude or GPT)
- **Provider**: Anthropic Claude API or OpenAI GPT-4
- **Endpoint**: `/v1/messages` (Claude) or `/v1/chat/completions` (GPT)
- **Authentication**: API key stored in environment variables, never in client code
- **Rate Limiting**: Client-side debouncing (500ms), request queuing
- **Prompt Engineering**:
  - System prompt includes Strudel syntax examples, musical terminology, Phase 0 constraints
  - User message context includes current loop state, recent changes, conversation history
  - Response format: Structured JSON with pattern code, explanation, affected tracks

#### Strudel Library Integration
- **Source**: NPM package `@strudel.cycles/core` and related packages
- **Initialization**: Load default samples and curated community banks on app startup
- **Pattern Evaluation**: Use `evaluate()` method to compile patterns
- **Playback**: Use Strudel's built-in scheduler and audio engine
- **Sample Banks**: Include defaults + 3-5 curated community banks from Awesome Strudel repository

---

## Technical Architecture

### Technology Stack

#### Frontend Framework
- **React 18+** with TypeScript (strict mode enabled)
- **Build Tool**: Vite or Next.js for fast development and optimized builds
- **State Management**: Zustand or React Context API
- **Styling**: Tailwind CSS or styled-components for component styling

#### Audio & Music
- **Strudel**: Core music pattern engine (`@strudel.cycles/core`, `@strudel.cycles/webaudio`)
- **Web Audio API**: Browser native audio for playback
- **Sample Sources**: Default Strudel samples + curated community banks (configured at build time)

#### LLM Integration
- **Primary**: Anthropic Claude API (Claude 3.5 Sonnet recommended for balance of speed/quality)
- **Alternative**: OpenAI GPT-4 Turbo (configurable via environment variable)
- **HTTP Client**: Fetch API with custom retry/timeout wrapper

#### Development Tools
- **TypeScript**: v5.0+ with strict mode
- **ESLint**: Enforces code quality rules from constitution
- **Prettier**: Automated code formatting
- **Jest + React Testing Library**: Unit and integration testing
- **Playwright**: End-to-end testing

#### Backend Server (Local Ubuntu)
- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js (lightweight HTTP server for static files and API proxy)
- **Purpose**: Serve static frontend assets, proxy LLM API requests to hide API keys
- **Process Manager**: PM2 (for process management and auto-restart)

#### Deployment (Local Ubuntu)
- **Hosting**: Self-hosted on Ubuntu machine via Nginx reverse proxy
- **Environment**: Local development and production on Ubuntu 22.04+
- **CI/CD**: GitHub Actions for automated testing, manual deployment to local Ubuntu server
- **Web Server**: Nginx as reverse proxy to Node.js backend

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (Client)                         │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                 React Application                          │ │
│  │                                                            │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐ │ │
│  │  │ Chat UI      │  │ Playback UI  │  │ Pattern View    │ │ │
│  │  │ Component    │  │ Component    │  │ Component       │ │ │
│  │  └──────┬───────┘  └──────┬───────┘  └────────┬────────┘ │ │
│  │         │                 │                    │          │ │
│  │         └────────┬────────┴────────────────────┘          │ │
│  │                  │                                        │ │
│  │         ┌────────▼────────────────────────────┐           │ │
│  │         │  Application Services (Managers)    │           │ │
│  │         │  - ConversationManager               │           │ │
│  │         │  - LoopStateManager                  │           │ │
│  │         │  - PlaybackManager                   │           │ │
│  │         └────┬──────────────────────┬──────────┘           │ │
│  │              │                      │                      │ │
│  │    ┌─────────▼────────┐   ┌─────────▼──────────────┐      │ │
│  │    │ Pattern          │   │ Strudel Integration    │      │ │
│  │    │ Generation       │   │ (Audio Engine)         │      │ │
│  │    │ Subsystem        │   │                        │      │ │
│  │    └─────────┬────────┘   └─────────┬──────────────┘      │ │
│  │              │                      │                      │ │
│  └──────────────┼──────────────────────┼──────────────────────┘ │
│                 │                      │                        │
│                 │                      │                        │
└─────────────────┼──────────────────────┼────────────────────────┘
                  │ HTTP                 │
                  │ /api/llm             │
┌─────────────────▼──────────────────────┼────────────────────────┐
│           Ubuntu Server (Local)        │                        │
│                                        │                        │
│  ┌──────────────────────────────┐     │                        │
│  │     Nginx Reverse Proxy       │     │                        │
│  │   (Port 80/443 → 3000)       │     │                        │
│  └──────────────┬────────────────┘     │                        │
│                 │                      │                        │
│  ┌──────────────▼────────────────┐     │                        │
│  │   Node.js + Express Server    │     │                        │
│  │   (Port 3000)                 │     │                        │
│  │   - Serve static files        │     │                        │
│  │   - API proxy for LLM         │     │                        │
│  │   - Managed by PM2            │     │                        │
│  └──────────────┬────────────────┘     │                        │
│                 │                      │                        │
└─────────────────┼──────────────────────┼────────────────────────┘
                  │                      │
          ┌───────▼───────┐      ┌───────▼────────────────────────┐
          │  LLM API      │      │  Web Audio API (Browser)       │
          │  (Claude/GPT) │      │  + Strudel Sample Banks        │
          │  (External)   │      │  (Loaded from /public)         │
          └───────────────┘      └────────────────────────────────┘
```

### Module Structure

```
project-root/
├── frontend/                # React application (client)
│   ├── src/
│   │   ├── components/      # React UI components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── TrackMixer.tsx
│   │   │   ├── PatternView.tsx
│   │   │   ├── MetadataPanel.tsx
│   │   │   └── ErrorDisplay.tsx
│   │   │
│   │   ├── services/        # Application services layer
│   │   │   ├── ConversationManager.ts
│   │   │   ├── LoopStateManager.ts
│   │   │   └── PlaybackManager.ts
│   │   │
│   │   ├── pattern-generation/  # Pattern generation subsystem
│   │   │   ├── LLMClient.ts
│   │   │   ├── PatternGenerator.ts
│   │   │   ├── PatternValidator.ts
│   │   │   └── prompts/
│   │   │       ├── systemPrompts.ts
│   │   │       └── strudelExamples.ts
│   │   │
│   │   ├── audio/           # Audio playback engine
│   │   │   ├── StrudelIntegration.ts
│   │   │   ├── AudioContextManager.ts
│   │   │   └── sampleBanks.ts
│   │   │
│   │   ├── types/           # TypeScript type definitions
│   │   │   ├── Loop.ts
│   │   │   ├── Track.ts
│   │   │   ├── ConversationTurn.ts
│   │   │   ├── PatternValidation.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── utils/           # Utility functions
│   │   │   ├── validation.ts
│   │   │   ├── errorHandling.ts
│   │   │   ├── retry.ts
│   │   │   └── logger.ts
│   │   │
│   │   ├── state/           # Global state management
│   │   │   └── globalState.ts
│   │   │
│   │   ├── hooks/           # Custom React hooks
│   │   │   ├── useConversation.ts
│   │   │   ├── usePlayback.ts
│   │   │   └── useLoopState.ts
│   │   │
│   │   ├── config/          # Configuration files
│   │   │   ├── llmConfig.ts
│   │   │   ├── audioConfig.ts
│   │   │   └── constants.ts
│   │   │
│   │   └── App.tsx          # Main application component
│   │
│   ├── public/              # Static assets
│   │   └── samples/         # Strudel sample banks (local copies)
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                 # Node.js Express server
│   ├── src/
│   │   ├── server.ts        # Main Express server
│   │   ├── routes/
│   │   │   └── llm.ts       # LLM API proxy endpoint
│   │   │
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   ├── requestLogger.ts
│   │   │   └── rateLimiter.ts
│   │   │
│   │   ├── services/
│   │   │   └── llmProxy.ts  # LLM API client (server-side)
│   │   │
│   │   └── config/
│   │       └── env.ts       # Environment configuration
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example         # Example environment variables
│
├── scripts/                 # Deployment and utility scripts
│   ├── deploy-local.sh      # Deploy to local Ubuntu server
│   ├── setup-nginx.sh       # Configure Nginx reverse proxy
│   └── setup-pm2.sh         # Configure PM2 process manager
│
├── nginx/                   # Nginx configuration
│   └── strudel-cocomposer.conf
│
├── .github/
│   └── workflows/
│       └── ci.yml           # GitHub Actions CI pipeline
│
└── README.md
```

### Database & Persistence

**Phase 0**: No database or persistent storage required. All state is in-memory within the browser session.

**Future Considerations**:
- Browser localStorage for session recovery (Phase 1+)
- Backend database (PostgreSQL) for multi-session projects (Phase 2+)
- Schema design for Loop, Track, Project entities when persistence is added

### API Design (Internal TypeScript Interfaces)

#### ConversationManager Interface
```typescript
interface ConversationManager {
  processUserMessage(message: string): Promise<ConversationTurn>;
  classifyIntent(message: string): IntentType;
  generateLLMPrompt(message: string, loopState: Loop): string;
  parseLLMResponse(response: string): PatternChangeRequest;
}

type IntentType = 'creation' | 'refinement' | 'question' | 'control';

interface ConversationTurn {
  id: string;
  userMessage: string;
  assistantResponse: string;
  timestamp: Date;
  intent: IntentType;
  affectedTracks: TrackName[];
  success: boolean;
  error?: Error;
}

interface PatternChangeRequest {
  trackName: TrackName;
  newPattern: string;
  explanation: string;
  metadataChanges?: Partial<LoopMetadata>;
}
```

#### LoopStateManager Interface
```typescript
interface LoopStateManager {
  createLoop(metadata: LoopMetadata): Loop;
  updateTrackPattern(trackName: TrackName, pattern: string): Result<Loop, Error>;
  toggleMute(trackName: TrackName): Loop;
  getLoopState(): Loop;
  rollbackToLastWorking(): Loop;
  validatePattern(pattern: string): PatternValidationResult;
}

interface Loop {
  id: string;
  metadata: LoopMetadata;
  tracks: Record<TrackName, Track>;
  createdAt: Date;
  lastModified: Date;
}

interface Track {
  name: TrackName;
  pattern: string;
  muted: boolean;
  lastModified: Date;
}

type TrackName = 'drums' | 'bass' | 'chords';

interface LoopMetadata {
  tempo: number;
  key?: string;
  scale?: string;
  style: string;
  complexity?: 'simple' | 'medium' | 'complex';
}

interface PatternValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
  validatedPattern?: string;
}

type Result<T, E> = { success: true; value: T } | { success: false; error: E };
```

#### PlaybackManager Interface
```typescript
interface PlaybackManager {
  initializeAudio(): Promise<void>;
  play(loop: Loop): void;
  pause(): void;
  resume(): void;
  updatePattern(trackName: TrackName, pattern: string): void;
  setMute(trackName: TrackName, muted: boolean): void;
  getPlaybackState(): PlaybackState;
}

interface PlaybackState {
  status: 'playing' | 'paused' | 'stopped';
  currentLoop: Loop | null;
  audioContextState: AudioContextState;
}

type AudioContextState = 'suspended' | 'running' | 'closed' | 'uninitialized';
```

### Security Architecture

#### Input Validation
- **User Text Input**: Sanitize all text to prevent XSS (use DOMPurify or similar)
- **Pattern Validation**: Allowlist Strudel syntax tokens, reject unknown functions or code injection attempts
- **LLM Response Validation**: Parse responses as JSON, validate structure before applying to state

#### API Security
- **LLM API Keys**: Store in environment variables, never commit to version control
- **Client-Side Key Handling**: Use serverless functions (Vercel/Netlify) to proxy LLM requests and hide API keys
- **Rate Limiting**: Implement client-side debouncing and request queuing to prevent abuse

#### Content Security Policy (CSP)
```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-eval' (required for Strudel);
  connect-src 'self' https://api.anthropic.com https://api.openai.com [sample CDNs];
  media-src 'self' [sample CDNs];
```

#### Dependency Security
- Regular `npm audit` scans
- Automated Dependabot updates
- Pin exact versions in `package-lock.json`

### Performance Optimization

#### Code Splitting
- Lazy load Strudel library and sample banks (only when user initiates audio)
- Split LLM client code from main bundle

#### Caching
- Cache compiled Strudel patterns for unchanged tracks
- Memoize expensive computations (pattern complexity analysis, validation results)

#### Web Workers
- If pattern evaluation blocks UI thread, offload to Web Worker
- LLM response parsing can be done in Web Worker for large responses

#### Asset Optimization
- Lazy load sample banks (only load drums samples initially, load others on demand)
- Use CDN for sample banks when possible
- Optimize bundle size with tree-shaking and minification

### Monitoring & Observability

#### Logging
```typescript
interface LogEntry {
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
  timestamp: string;
  event: string;
  sessionId: string;
  data: Record<string, any>;
  error?: Error;
}
```

**Key Events to Log**:
- User message received
- LLM request sent
- LLM response received
- Pattern validation result
- Loop state change
- Playback state change
- Error occurrence

#### Metrics (Development Mode)
- Response time histogram (user input → playback update)
- LLM API success/failure rate
- Pattern validation success rate
- Average conversation turns to successful loop creation

#### Error Tracking
- Console errors captured and logged
- Unhandled promise rejections caught
- Integration with Sentry or similar (optional for Phase 0)

### Testing Strategy

#### Unit Tests (60% of test suite)
- **Pattern Validation**: Test PatternValidator with valid/invalid Strudel syntax
- **State Mutations**: Test LoopStateManager create/update/rollback logic
- **Intent Classification**: Test ConversationManager intent parsing
- **Utility Functions**: Test retry logic, timeout logic, validation helpers

#### Integration Tests (30% of test suite)
- **Pattern Generation Flow**: Mock LLM API, test full flow from user input → validated pattern
- **Loop Refinement Flow**: Test updating existing loop, verifying state changes
- **Error Recovery**: Test rollback when LLM returns invalid syntax
- **Playback Integration**: Test PlaybackManager with mock Strudel patterns

#### End-to-End Tests (10% of test suite)
- **Happy Path**: Create loop → refine 3 times → verify patterns and playback
- **Error Path**: Request invalid change → verify error display and state preservation
- **Mute/Unmute**: Create loop → mute each track → verify audio state

#### Test Tools
- Jest for unit/integration tests
- React Testing Library for component tests
- Playwright for E2E tests
- Mock Service Worker (MSW) for mocking LLM API

### Deployment Architecture

#### Phase 0 Local Ubuntu Deployment

**Ubuntu Server Requirements**:
- Ubuntu 22.04 LTS or later
- Node.js 20+ LTS installed
- Nginx installed
- PM2 globally installed (`npm install -g pm2`)
- Git installed for pulling updates
- Minimum 2GB RAM, 10GB disk space

**Deployment Process**:

1. **Initial Setup on Ubuntu Server**:
```bash
# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Nginx
sudo apt-get install -y nginx

# Install PM2 globally
sudo npm install -g pm2

# Clone repository
git clone <repository-url> /opt/strudel-cocomposer
cd /opt/strudel-cocomposer

# Install dependencies
cd frontend && npm install && cd ..
cd backend && npm install && cd ..

# Build frontend
cd frontend && npm run build && cd ..

# Configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env to add LLM API keys
```

2. **Configure Nginx Reverse Proxy**:
```bash
# Copy Nginx configuration
sudo cp nginx/strudel-cocomposer.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/strudel-cocomposer.conf /etc/nginx/sites-enabled/

# Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx
```

3. **Start Backend with PM2**:
```bash
cd /opt/strudel-cocomposer/backend
pm2 start npm --name "strudel-backend" -- start
pm2 save
pm2 startup  # Follow instructions to enable PM2 on system boot
```

4. **Access Application**:
- Open browser to `http://localhost` or server IP address
- Nginx serves frontend static files and proxies API requests to Node.js backend

**Directory Structure on Ubuntu Server**:
```
/opt/strudel-cocomposer/
├── frontend/
│   ├── dist/                # Built static files (served by Nginx)
│   └── ...
├── backend/
│   ├── dist/                # Compiled TypeScript
│   ├── .env                 # Environment variables (API keys)
│   └── ...
└── logs/                    # Application logs (PM2 managed)
```

**Environment Variables** (backend/.env):
```bash
# LLM API Configuration
LLM_PROVIDER=claude          # or "openai"
CLAUDE_API_KEY=sk-ant-...    # Anthropic API key
OPENAI_API_KEY=sk-...        # OpenAI API key (if using GPT)

# Server Configuration
PORT=3000
NODE_ENV=production

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000   # 1 minute
RATE_LIMIT_MAX_REQUESTS=20   # Max 20 requests per minute
```

**Nginx Configuration** (nginx/strudel-cocomposer.conf):
```nginx
server {
    listen 80;
    server_name localhost;  # Change to domain name if applicable

    # Serve frontend static files
    root /opt/strudel-cocomposer/frontend/dist;
    index index.html;

    # Frontend routes (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Node.js backend
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 30s;
    }

    # Static assets (sample banks, etc.)
    location /samples/ {
        alias /opt/strudel-cocomposer/frontend/dist/samples/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Update/Deployment Workflow**:
```bash
#!/bin/bash
# scripts/deploy-local.sh

set -e

echo "Pulling latest changes..."
git pull origin main

echo "Installing frontend dependencies..."
cd frontend && npm install

echo "Building frontend..."
npm run build

echo "Installing backend dependencies..."
cd ../backend && npm install

echo "Building backend..."
npm run build

echo "Restarting backend with PM2..."
pm2 restart strudel-backend

echo "Deployment complete!"
```

#### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install frontend dependencies
        run: cd frontend && npm ci

      - name: Run ESLint
        run: cd frontend && npm run lint

      - name: Run unit tests
        run: cd frontend && npm test

      - name: Check code coverage
        run: cd frontend && npm run test:coverage
        # Fail if coverage < 80%

  test-backend:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install backend dependencies
        run: cd backend && npm ci

      - name: Run ESLint
        run: cd backend && npm run lint

      - name: Run unit tests
        run: cd backend && npm test

  build:
    runs-on: ubuntu-latest
    needs: [test-frontend, test-backend]
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Build frontend
        run: cd frontend && npm ci && npm run build

      - name: Build backend
        run: cd backend && npm ci && npm run build

      - name: Run E2E tests
        run: |
          cd backend && npm start &
          BACKEND_PID=$!
          cd ../frontend && npx playwright test
          kill $BACKEND_PID

  # Manual deployment trigger (not automated for local Ubuntu)
  # After CI passes, deploy manually using scripts/deploy-local.sh on the server
```

**PM2 Ecosystem File** (backend/ecosystem.config.js):
```javascript
module.exports = {
  apps: [{
    name: 'strudel-backend',
    script: './dist/server.js',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '../logs/err.log',
    out_file: '../logs/out.log',
    log_file: '../logs/combined.log',
    time: true,
    max_memory_restart: '500M'
  }]
};
```

### Scalability Considerations (Future Phases)

While Phase 0 is client-side only with 3 tracks, the architecture should prepare for:

- **Multiple Sections**: Refactor Loop to support Section[] with arrangement timeline
- **More Tracks**: Ensure pattern generation and playback scale linearly (tested up to 8 tracks)
- **Persistence**: Design state serialization format compatible with future database schema
- **Collaboration**: State mutations designed to support eventual CRDT-based multi-user editing
- **Backend Services**: Conversation/Pattern generation can be moved to backend for better API key security and rate limiting

---

## Success Criteria

### Measurable Outcomes

#### User Experience Metrics
- **SC-001**: 90% of users successfully create a recognizable loop within 5 conversational turns
- **SC-002**: Users can make 3 sequential refinements and perceive each change as moving in the requested direction (measured via user survey)
- **SC-003**: 80% of users describe the interaction as "collaborative", "playful", or "musically useful" (vs. "random" or "opaque")
- **SC-004**: Users successfully mute/unmute tracks and hear immediate audio response 100% of the time

#### Performance Metrics
- **SC-005**: 95th percentile response time (user input → updated playback) is under 5 seconds
- **SC-006**: LLM API calls complete within 3 seconds for 95th percentile
- **SC-007**: Playback remains stable for 10+ minutes without dropouts or memory leaks
- **SC-008**: Application loads and becomes interactive within 3 seconds on broadband

#### Reliability Metrics
- **SC-009**: Zero crashes during 30-minute test sessions (must preserve last working state on errors)
- **SC-010**: Pattern validation catches 100% of invalid Strudel syntax before evaluation
- **SC-011**: Error messages are actionable (user can understand what went wrong and what to try next)

#### Code Quality Metrics
- **SC-012**: 80%+ code coverage for business logic, 100% for pattern parsing and state management
- **SC-013**: All PRs pass linting (ESLint) with zero errors
- **SC-014**: Zero high/critical npm audit vulnerabilities at release time

#### Product-Level Learning Outcomes
- **SC-015**: Clear answer to "Does conversational control feel natural?" (qualitative user feedback)
- **SC-016**: Clear answer to "Are users comfortable with chat + audio + pattern view?" (measure which features are used)
- **SC-017**: Identification of top 5 most common refinement types (density, swing, complexity, etc.) to inform future explicit controls

---

## Risk Assessment & Mitigation

### Technical Risks

#### Risk: LLM generates invalid or unmusical patterns
- **Likelihood**: Medium
- **Impact**: High (breaks core experience)
- **Mitigation**:
  - Robust pattern validation before evaluation
  - LLM system prompts with extensive Strudel syntax examples
  - Fallback to last working pattern on validation failure
  - Iterative prompt engineering based on testing

#### Risk: LLM API latency or timeouts
- **Likelihood**: Medium
- **Impact**: Medium (poor user experience)
- **Mitigation**:
  - Timeout logic (3 seconds max)
  - Retry with exponential backoff (max 2 retries)
  - Clear loading states in UI
  - Preserve last working state during processing

#### Risk: Strudel playback instability with 3 concurrent tracks
- **Likelihood**: Low
- **Impact**: High (audio glitches ruin experience)
- **Mitigation**:
  - Extensive playback testing on mid-range hardware
  - Pattern complexity limits (reject overly complex patterns)
  - Web Worker for pattern evaluation if UI thread blocks
  - Graceful degradation (reduce sample quality if needed)

#### Risk: Browser audio context restrictions (requires user gesture)
- **Likelihood**: High (browser security policy)
- **Impact**: Medium (confusing first-time experience)
- **Mitigation**:
  - Clear "Enable Audio" button with explanation
  - Detect blocked audio context and show friendly prompt
  - Initialize audio on first user interaction automatically

### Product Risks

#### Risk: Conversational control feels too opaque (users don't understand what's happening)
- **Likelihood**: Medium
- **Impact**: High (invalidates core concept)
- **Mitigation**:
  - Always provide clear explanations for pattern changes
  - Pattern view lets users see what's actually happening
  - Start with simple, explicit examples in onboarding
  - User testing to identify confusion points

#### Risk: Users expect features beyond Phase 0 scope
- **Likelihood**: High
- **Impact**: Low (can be managed with communication)
- **Mitigation**:
  - Clear messaging about Phase 0 limitations
  - Collect feature requests to inform future phases
  - Set expectations upfront (single loop, 3 tracks, no save)

#### Risk: LLM costs become prohibitive
- **Likelihood**: Low (Phase 0 is small-scale)
- **Impact**: Medium (affects scalability)
- **Mitigation**:
  - Monitor API usage and costs
  - Implement caching for repeated requests
  - Consider smaller/cheaper models for simple refinements
  - Plan for future backend caching and batching

### Security Risks

#### Risk: XSS vulnerabilities via user input or LLM responses
- **Likelihood**: Low (with proper sanitization)
- **Impact**: High (security breach)
- **Mitigation**:
  - Sanitize all user text input (DOMPurify)
  - Validate LLM responses against expected schema
  - Content Security Policy to prevent script injection

#### Risk: API key exposure
- **Likelihood**: Medium (common mistake)
- **Impact**: High (API abuse, cost overruns)
- **Mitigation**:
  - Never commit API keys to version control
  - Use serverless functions to proxy API requests
  - Environment variable management in hosting platform
  - Regular security audits

---

## Appendix: LLM Prompt Engineering

### System Prompt Template

```
You are a musical collaborator helping a user create and refine a music loop using Strudel, a pattern-based music language.

CONTEXT:
- The user is working on a single loop with 3 tracks: Drums, Bass, Chords
- Current loop state: {tempo} BPM, {key}, {style}
- Current patterns:
  Drums: {currentDrumPattern}
  Bass: {currentBassPattern}
  Chords: {currentChordPattern}

CAPABILITIES:
- Generate new Strudel patterns from natural language descriptions
- Refine existing patterns based on user feedback (make busier, add swing, simplify, etc.)
- Explain changes in musical terms

STRUDEL SYNTAX EXAMPLES:
Drums: s("bd sd, ~ sd").bank('RolandTR808')
Bass: note("c2 c3 f2 g2").s("sawtooth").lpf(800)
Chords: note("<a'm7 f^7>").voicing().s("piano")

RESPONSE FORMAT (JSON):
{
  "trackName": "drums" | "bass" | "chords" | "all",
  "newPattern": "<valid Strudel pattern>",
  "explanation": "<brief musical explanation of what changed and why>",
  "metadataChanges": { "tempo": 80, "key": "Am" } // optional
}

RULES:
- Always return valid Strudel syntax
- Keep patterns simple and musical
- Explain changes in terms of musical concepts (groove, density, swing, feel)
- If request is ambiguous, state your assumption
- If request is impossible, explain why and suggest alternatives
```

### Example User Prompts & Expected Responses

**User**: "Make a chill lo-fi loop at 80 BPM"

**Expected LLM Response**:
```json
{
  "trackName": "all",
  "drums": "s('bd ~ sd ~, [~ hh]*4').bank('RolandTR808').gain(0.6)",
  "bass": "note('c2 ~ f2 g2').s('sawtooth').lpf(600).room(0.3)",
  "chords": "note('<am7 fmaj7>').voicing().s('piano').gain(0.4)",
  "explanation": "I created a laid-back lo-fi loop at 80 BPM in A minor. The drums have a simple kick-snare pattern with steady hi-hats. The bass plays a minimal root-note progression. The chords alternate between Am7 and Fmaj7 for a chill vibe.",
  "metadataChanges": { "tempo": 80, "key": "Am", "style": "chill lo-fi" }
}
```

**User**: "Make the drums less busy"

**Expected LLM Response**:
```json
{
  "trackName": "drums",
  "newPattern": "s('bd ~ sd ~').bank('RolandTR808').gain(0.6)",
  "explanation": "I removed the hi-hats to simplify the drum pattern, keeping just the core kick-snare groove for a more spacious feel."
}
```

---

## Appendix: Strudel Pattern Examples for Reference

### Drum Patterns
```javascript
// Simple kick-snare
s("bd ~ sd ~")

// With hi-hats
s("bd sd, [~ hh]*4")

// Busier groove
s("bd*2 ~ sd [~ bd]")

// With fills
s("bd sd, ~ hh [hh hh]")
```

### Bass Patterns
```javascript
// Simple root notes
note("c2 ~ f2 g2").s("sawtooth")

// Walking bass
note("c2 d2 e2 f2").s("sawtooth").lpf(800)

// Syncopated
note("c2 [~ c3] f2 ~").s("triangle")
```

### Chord Patterns
```javascript
// Basic progression
note("<am7 fmaj7 cmaj7 gmaj7>").voicing().s("piano")

// Arpeggiated
note("<am7 fmaj7>").voicing().arp().s("piano")

// Pads
note("<a'm7 f^7>").voicing().s("sawtooth").lpf(1200).room(0.5)
```

---

## Version History

- **v1.0.0** (2025-11-14): Initial specification created from Phase 0 PRD
  - Defined 7 prioritized user stories with acceptance scenarios
  - Documented functional/non-functional requirements
  - Designed solution architecture with 4-layer separation
  - Specified technical architecture with TypeScript interfaces
  - Defined success criteria and risk mitigation strategies

---

**Document Status**: Draft - Ready for Technical Review
**Next Steps**:
1. Technical review by engineering team
2. Validate LLM prompt templates with actual API testing
3. Confirm Strudel library compatibility and sample bank selection
4. Refine timeline and resource estimates
5. Approve and move to implementation planning
