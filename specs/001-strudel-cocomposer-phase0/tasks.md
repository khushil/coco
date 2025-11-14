# Tasks: Strudel Co-Composer Phase 0 Prototype

**Input**: Design documents from `/specs/001-strudel-cocomposer-phase0/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are included as the constitution requires TDD (Test-Driven Development) workflow.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4, US5, US6, US7)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- Tasks below follow web app structure as specified in plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project root structure with backend/ and frontend/ directories
- [ ] T002 Initialize backend TypeScript project with Express dependencies in backend/package.json
- [ ] T003 [P] Initialize frontend TypeScript + React project with Vite in frontend/package.json
- [ ] T004 [P] Configure TypeScript strict mode in backend/tsconfig.json
- [ ] T005 [P] Configure TypeScript strict mode in frontend/tsconfig.json
- [ ] T006 [P] Setup ESLint with TypeScript rules in backend/.eslintrc.json
- [ ] T007 [P] Setup ESLint with TypeScript + React rules in frontend/.eslintrc.json
- [ ] T008 [P] Setup Prettier configuration in .prettierrc at repo root
- [ ] T009 [P] Configure pre-commit hooks (Husky) for linting and tests in .husky/
- [ ] T010 [P] Create backend .env.example with LLM_PROVIDER, CLAUDE_API_KEY, OPENAI_API_KEY, PORT, NODE_ENV
- [ ] T011 [P] Add .gitignore for node_modules, .env, dist/, build/ at repo root
- [ ] T012 [P] Setup GitHub Actions CI workflow in .github/workflows/ci.yml
- [ ] T013 [P] Install Strudel packages (@strudel.cycles/core, @strudel.cycles/webaudio) in frontend/package.json
- [ ] T014 [P] Install Zustand and Immer for state management in frontend/package.json
- [ ] T015 [P] Install Zod for validation in frontend/package.json and backend/package.json
- [ ] T016 [P] Install testing dependencies (Jest, React Testing Library, Playwright, MSW) in frontend/package.json
- [ ] T017 [P] Configure Jest in frontend/jest.config.js
- [ ] T018 [P] Configure Playwright in frontend/playwright.config.ts
- [ ] T019 [P] Create deployment scripts directory scripts/ with deploy-local.sh, setup-nginx.sh, setup-pm2.sh
- [ ] T020 [P] Create Nginx configuration file in nginx/strudel-cocomposer.conf

**Checkpoint**: Project structure initialized, dependencies installed, tooling configured

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Backend Foundation

- [ ] T021 Create Express server entry point in backend/src/server.ts with basic health check endpoint
- [ ] T022 [P] Implement environment configuration loader in backend/src/config/env.ts
- [ ] T023 [P] Implement request logger middleware in backend/src/middleware/requestLogger.ts
- [ ] T024 [P] Implement error handler middleware in backend/src/middleware/errorHandler.ts
- [ ] T025 [P] Implement rate limiter middleware (20 req/min) in backend/src/middleware/rateLimiter.ts
- [ ] T026 Implement LLM proxy service base class in backend/src/services/llmProxy.ts with timeout and retry logic

### Frontend Foundation - Type System

- [ ] T027 [P] Define TrackName, IntentType, PlaybackStatus, AudioContextState types in frontend/src/types/index.ts
- [ ] T028 [P] Define LoopMetadata interface in frontend/src/types/Loop.ts
- [ ] T029 [P] Define Track interface in frontend/src/types/Track.ts
- [ ] T030 [P] Define Loop interface in frontend/src/types/Loop.ts
- [ ] T031 [P] Define ConversationTurn interface in frontend/src/types/ConversationTurn.ts
- [ ] T032 [P] Define PatternValidationResult interface in frontend/src/types/PatternValidation.ts
- [ ] T033 [P] Define Result<T, E> type in frontend/src/types/index.ts

### Frontend Foundation - Validation Schemas

- [ ] T034 [P] Create Zod schema for TrackName in frontend/src/types/Track.ts
- [ ] T035 [P] Create Zod schema for LoopMetadata in frontend/src/types/Loop.ts
- [ ] T036 [P] Create Zod schema for Loop in frontend/src/types/Loop.ts
- [ ] T037 [P] Create Zod schema for ConversationTurn in frontend/src/types/ConversationTurn.ts

### Frontend Foundation - Utilities

- [ ] T038 [P] Implement structured logger in frontend/src/utils/logger.ts with JSON format
- [ ] T039 [P] Implement retry utility function in frontend/src/utils/retry.ts
- [ ] T040 [P] Implement timeout utility function in frontend/src/utils/retry.ts
- [ ] T041 [P] Implement debounce utility in frontend/src/utils/debounce.ts (500ms)
- [ ] T042 [P] Implement error handling utilities in frontend/src/utils/errorHandling.ts

### Frontend Foundation - Configuration

- [ ] T043 [P] Create LLM client configuration in frontend/src/config/llmConfig.ts
- [ ] T044 [P] Create audio configuration in frontend/src/config/audioConfig.ts with default tempo, sample banks
- [ ] T045 [P] Create app constants in frontend/src/config/constants.ts

### Frontend Foundation - State Management

- [ ] T046 Create Zustand store with Immer in frontend/src/state/globalState.ts
- [ ] T047 Add loop state to Zustand store (loop, lastWorkingLoop)
- [ ] T048 Add conversation history to Zustand store (conversationHistory, max 20 turns)
- [ ] T049 Add playback state to Zustand store (playbackState, isProcessing, error, muteState)
- [ ] T050 Add state actions to Zustand store (createLoop, updateTrackPattern, toggleMute, setPlaybackState, addConversationTurn, setError, setProcessing, rollbackToLastWorking)

### Frontend Foundation - UI Shell

- [ ] T051 Create root App component in frontend/src/App.tsx with basic layout structure
- [ ] T052 [P] Create ErrorDisplay component in frontend/src/components/ErrorDisplay.tsx
- [ ] T053 [P] Setup Tailwind CSS or styled-components in frontend/src/

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Initial Loop Creation (Priority: P1) 🎯 MVP

**Goal**: User can describe a musical idea in natural language and hear a generated loop play automatically

**Independent Test**: Enter "Make a chill lo-fi loop at 80 BPM" → System generates 3-track loop → Playback starts automatically → Patterns displayed

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T054 [P] [US1] Write unit test for intent classification (creation intent) in frontend/tests/unit/ConversationManager.test.ts
- [ ] T055 [P] [US1] Write unit test for LLM prompt generation (creation) in frontend/tests/unit/ConversationManager.test.ts
- [ ] T056 [P] [US1] Write unit test for LLM response parsing in frontend/tests/unit/ConversationManager.test.ts
- [ ] T057 [P] [US1] Write unit test for pattern validation (valid patterns) in frontend/tests/unit/PatternValidator.test.ts
- [ ] T058 [P] [US1] Write unit test for pattern validation (invalid patterns) in frontend/tests/unit/PatternValidator.test.ts
- [ ] T059 [P] [US1] Write unit test for loop creation in frontend/tests/unit/LoopStateManager.test.ts
- [ ] T060 [P] [US1] Write integration test for full loop creation flow in frontend/tests/integration/loopCreation.test.ts
- [ ] T061 [P] [US1] Write E2E test for loop creation user journey in frontend/tests/e2e/loopCreation.spec.ts

### Backend Implementation for User Story 1

- [ ] T062 [P] [US1] Implement POST /api/llm/generate-pattern endpoint in backend/src/routes/llm.ts
- [ ] T063 [US1] Implement Claude API integration in backend/src/services/llmProxy.ts (generatePattern method)
- [ ] T064 [P] [US1] Implement OpenAI API integration as fallback in backend/src/services/llmProxy.ts

### Frontend Services for User Story 1

- [ ] T065 [P] [US1] Create Strudel examples library in frontend/src/pattern-generation/prompts/strudelExamples.ts
- [ ] T066 [P] [US1] Create system prompts for creation in frontend/src/pattern-generation/prompts/systemPrompts.ts
- [ ] T067 [US1] Implement LLMClient in frontend/src/pattern-generation/LLMClient.ts with timeout, retry, and backend proxy calls
- [ ] T068 [US1] Implement PatternValidator in frontend/src/pattern-generation/PatternValidator.ts with 4-stage validation
- [ ] T069 [US1] Implement PatternGenerator.generateFromDescription() in frontend/src/pattern-generation/PatternGenerator.ts
- [ ] T070 [US1] Implement ConversationManager.classifyIntent() for creation intent in frontend/src/services/ConversationManager.ts
- [ ] T071 [US1] Implement ConversationManager.generateLLMPrompt() for creation in frontend/src/services/ConversationManager.ts
- [ ] T072 [US1] Implement ConversationManager.parseLLMResponse() in frontend/src/services/ConversationManager.ts
- [ ] T073 [US1] Implement ConversationManager.processUserMessage() for creation flow in frontend/src/services/ConversationManager.ts
- [ ] T074 [US1] Implement LoopStateManager.createLoop() in frontend/src/services/LoopStateManager.ts
- [ ] T075 [US1] Implement LoopStateManager.validatePattern() in frontend/src/services/LoopStateManager.ts

### Audio Integration for User Story 1

- [ ] T076 [US1] Implement AudioContextManager in frontend/src/audio/AudioContextManager.ts with permission handling
- [ ] T077 [US1] Implement StrudelIntegration.initializeStrudel() in frontend/src/audio/StrudelIntegration.ts
- [ ] T078 [US1] Implement StrudelIntegration.evaluatePattern() in frontend/src/audio/StrudelIntegration.ts
- [ ] T079 [US1] Implement StrudelIntegration.startPlayback() in frontend/src/audio/StrudelIntegration.ts
- [ ] T080 [US1] Configure default sample banks in frontend/src/audio/sampleBanks.ts
- [ ] T081 [US1] Implement PlaybackManager.initializeAudio() in frontend/src/services/PlaybackManager.ts
- [ ] T082 [US1] Implement PlaybackManager.play() in frontend/src/services/PlaybackManager.ts

### UI Components for User Story 1

- [ ] T083 [US1] Create ChatInterface component in frontend/src/components/ChatInterface.tsx with text input and message display
- [ ] T084 [US1] Create useConversation custom hook in frontend/src/hooks/useConversation.ts
- [ ] T085 [US1] Integrate ChatInterface with ConversationManager in frontend/src/App.tsx
- [ ] T086 [US1] Add loading state indicator to ChatInterface for pattern generation
- [ ] T087 [US1] Add "Enable Audio" button with permission handler in frontend/src/App.tsx

**Checkpoint**: User Story 1 complete - User can create loops from natural language and hear them play

---

## Phase 4: User Story 2 - Iterative Loop Refinement (Priority: P1)

**Goal**: User can refine existing loops with targeted commands while other elements remain unchanged

**Independent Test**: Create loop → Enter "Make the drums less busy" → Only drum pattern updates → Other tracks unchanged → Refinement audible

### Tests for User Story 2

- [ ] T088 [P] [US2] Write unit test for intent classification (refinement intent) in frontend/tests/unit/ConversationManager.test.ts
- [ ] T089 [P] [US2] Write unit test for LLM prompt with loop context in frontend/tests/unit/ConversationManager.test.ts
- [ ] T090 [P] [US2] Write unit test for pattern refinement response parsing in frontend/tests/unit/ConversationManager.test.ts
- [ ] T091 [P] [US2] Write unit test for updateTrackPattern in frontend/tests/unit/LoopStateManager.test.ts
- [ ] T092 [P] [US2] Write unit test for rollback on error in frontend/tests/unit/LoopStateManager.test.ts
- [ ] T093 [P] [US2] Write integration test for pattern refinement flow in frontend/tests/integration/patternRefinement.test.ts
- [ ] T094 [P] [US2] Write E2E test for sequential refinements in frontend/tests/e2e/refinement.spec.ts

### Backend Implementation for User Story 2

- [ ] T095 [P] [US2] Implement POST /api/llm/refine-pattern endpoint in backend/src/routes/llm.ts

### Frontend Services for User Story 2

- [ ] T096 [P] [US2] Create system prompts for refinement in frontend/src/pattern-generation/prompts/systemPrompts.ts
- [ ] T097 [US2] Implement PatternGenerator.refinePattern() in frontend/src/pattern-generation/PatternGenerator.ts
- [ ] T098 [US2] Extend ConversationManager.classifyIntent() for refinement intent in frontend/src/services/ConversationManager.ts
- [ ] T099 [US2] Extend ConversationManager.generateLLMPrompt() with loop context for refinement in frontend/src/services/ConversationManager.ts
- [ ] T100 [US2] Extend ConversationManager.processUserMessage() for refinement flow in frontend/src/services/ConversationManager.ts
- [ ] T101 [US2] Implement LoopStateManager.updateTrackPattern() in frontend/src/services/LoopStateManager.ts
- [ ] T102 [US2] Implement LoopStateManager.rollbackToLastWorking() in frontend/src/services/LoopStateManager.ts
- [ ] T103 [US2] Implement PlaybackManager.updatePattern() for live pattern updates in frontend/src/services/PlaybackManager.ts

### Error Handling for User Story 2

- [ ] T104 [US2] Implement ConversationManager.handleError() for user-friendly error messages in frontend/src/services/ConversationManager.ts
- [ ] T105 [US2] Add retry logic for failed LLM requests (max 2 retries) in frontend/src/pattern-generation/LLMClient.ts
- [ ] T106 [US2] Add error recovery flow in ChatInterface to preserve last working state

**Checkpoint**: User Story 2 complete - User can iteratively refine loops through conversation

---

## Phase 5: User Story 5 - Playback Control (Priority: P1)

**Goal**: User can play, pause, and resume playback with immediate response (<50ms)

**Independent Test**: Create loop → Click pause → Audio stops immediately → Click play → Audio resumes immediately

### Tests for User Story 5

- [ ] T107 [P] [US5] Write unit test for PlaybackManager.pause() in frontend/tests/unit/PlaybackManager.test.ts
- [ ] T108 [P] [US5] Write unit test for PlaybackManager.resume() in frontend/tests/unit/PlaybackManager.test.ts
- [ ] T109 [P] [US5] Write unit test for PlaybackManager.stop() in frontend/tests/unit/PlaybackManager.test.ts
- [ ] T110 [P] [US5] Write integration test for playback state transitions in frontend/tests/integration/playback.test.ts
- [ ] T111 [P] [US5] Write E2E test for playback controls user interaction in frontend/tests/e2e/playbackControls.spec.ts

### Frontend Services for User Story 5

- [ ] T112 [US5] Implement StrudelIntegration.stopPlayback() in frontend/src/audio/StrudelIntegration.ts
- [ ] T113 [US5] Implement PlaybackManager.pause() in frontend/src/services/PlaybackManager.ts
- [ ] T114 [US5] Implement PlaybackManager.resume() in frontend/src/services/PlaybackManager.ts
- [ ] T115 [US5] Implement PlaybackManager.stop() in frontend/src/services/PlaybackManager.ts
- [ ] T116 [US5] Implement PlaybackManager.getPlaybackState() in frontend/src/services/PlaybackManager.ts

### UI Components for User Story 5

- [ ] T117 [US5] Create PlaybackControls component in frontend/src/components/PlaybackControls.tsx with play, pause, stop buttons
- [ ] T118 [US5] Create usePlayback custom hook in frontend/src/hooks/usePlayback.ts
- [ ] T119 [US5] Add visual playback state indicators (playing/paused/stopped) to PlaybackControls component
- [ ] T120 [US5] Add keyboard shortcuts for playback (Space = play/pause) in frontend/src/App.tsx
- [ ] T121 [US5] Integrate PlaybackControls with PlaybackManager in frontend/src/App.tsx

**Checkpoint**: User Story 5 complete - User has full playback control with immediate response

---

## Phase 6: User Story 3 - Track Mute/Unmute Control (Priority: P2)

**Goal**: User can mute/unmute individual tracks to isolate parts with immediate audio response

**Independent Test**: Create loop → Mute drums → Drums silent, bass/chords continue → Unmute drums → Drums audible again

### Tests for User Story 3

- [ ] T122 [P] [US3] Write unit test for LoopStateManager.toggleMute() in frontend/tests/unit/LoopStateManager.test.ts
- [ ] T123 [P] [US3] Write unit test for PlaybackManager.setMute() in frontend/tests/unit/PlaybackManager.test.ts
- [ ] T124 [P] [US3] Write integration test for mute state synchronization in frontend/tests/integration/muteControl.test.ts
- [ ] T125 [P] [US3] Write E2E test for mute/unmute user interaction in frontend/tests/e2e/muteControl.spec.ts

### Frontend Services for User Story 3

- [ ] T126 [US3] Implement StrudelIntegration.setTrackVolume() for muting in frontend/src/audio/StrudelIntegration.ts
- [ ] T127 [US3] Implement LoopStateManager.toggleMute() in frontend/src/services/LoopStateManager.ts
- [ ] T128 [US3] Implement PlaybackManager.setMute() in frontend/src/services/PlaybackManager.ts

### UI Components for User Story 3

- [ ] T129 [US3] Create TrackMixer component in frontend/src/components/TrackMixer.tsx with mute buttons per track
- [ ] T130 [US3] Create useLoopState custom hook in frontend/src/hooks/useLoopState.ts
- [ ] T131 [US3] Add visual mute indicators (icons, colors) to TrackMixer component
- [ ] T132 [US3] Add ARIA labels for mute buttons accessibility
- [ ] T133 [US3] Integrate TrackMixer with LoopStateManager in frontend/src/App.tsx

**Checkpoint**: User Story 3 complete - User can mute/unmute tracks independently

---

## Phase 7: User Story 4 - Pattern Inspection and Copy (Priority: P2)

**Goal**: User can view Strudel pattern code for each track and copy to clipboard

**Independent Test**: Create loop → Open pattern view → All 3 patterns displayed with labels → Copy drum pattern → Text copied to clipboard

### Tests for User Story 4

- [ ] T134 [P] [US4] Write unit test for pattern display formatting in frontend/tests/unit/PatternView.test.tsx
- [ ] T135 [P] [US4] Write unit test for copy-to-clipboard functionality in frontend/tests/unit/PatternView.test.tsx
- [ ] T136 [P] [US4] Write E2E test for pattern view and copy in frontend/tests/e2e/patternView.spec.ts

### UI Components for User Story 4

- [ ] T137 [US4] Create PatternView component in frontend/src/components/PatternView.tsx with read-only pattern display
- [ ] T138 [US4] Add track labels (Drums, Bass, Chords) to PatternView component
- [ ] T139 [US4] Add copy-to-clipboard button per pattern in PatternView component
- [ ] T140 [US4] Implement copy-to-clipboard utility using Clipboard API in frontend/src/utils/clipboard.ts
- [ ] T141 [US4] Add visual feedback for successful copy in PatternView component
- [ ] T142 [US4] Add ARIA labels for screen reader support in PatternView component
- [ ] T143 [US4] Sync PatternView with loop state updates (real-time display) in frontend/src/App.tsx

**Checkpoint**: User Story 4 complete - User can inspect and copy pattern code

---

## Phase 8: User Story 7 - Conversational Clarification (Priority: P2)

**Goal**: User can ask questions about loop state and receive contextual answers

**Independent Test**: Create loop at 100 BPM → Ask "What's the tempo?" → System responds "The current tempo is 100 BPM"

### Tests for User Story 7

- [ ] T144 [P] [US7] Write unit test for intent classification (question intent) in frontend/tests/unit/ConversationManager.test.ts
- [ ] T145 [P] [US7] Write unit test for question answering with loop context in frontend/tests/unit/PatternGenerator.test.ts
- [ ] T146 [P] [US7] Write E2E test for conversational questions in frontend/tests/e2e/conversationQuestions.spec.ts

### Backend Implementation for User Story 7

- [ ] T147 [P] [US7] Implement POST /api/llm/answer-question endpoint in backend/src/routes/llm.ts

### Frontend Services for User Story 7

- [ ] T148 [P] [US7] Create system prompts for question answering in frontend/src/pattern-generation/prompts/systemPrompts.ts
- [ ] T149 [US7] Implement PatternGenerator.answerQuestion() in frontend/src/pattern-generation/PatternGenerator.ts
- [ ] T150 [US7] Extend ConversationManager.classifyIntent() for question intent in frontend/src/services/ConversationManager.ts
- [ ] T151 [US7] Extend ConversationManager.processUserMessage() for question flow in frontend/src/services/ConversationManager.ts

**Checkpoint**: User Story 7 complete - User can ask questions about loop state

---

## Phase 9: User Story 6 - View Loop Metadata (Priority: P3)

**Goal**: User can view loop metadata (tempo, key, style) in persistent display

**Independent Test**: Create loop at 80 BPM in A minor → Metadata panel shows "80 BPM, A minor, chill lo-fi"

### Tests for User Story 6

- [ ] T152 [P] [US6] Write unit test for metadata display formatting in frontend/tests/unit/MetadataPanel.test.tsx
- [ ] T153 [P] [US6] Write integration test for metadata updates on refinement in frontend/tests/integration/metadataSync.test.ts
- [ ] T154 [P] [US6] Write E2E test for metadata display in frontend/tests/e2e/metadata.spec.ts

### UI Components for User Story 6

- [ ] T155 [US6] Create MetadataPanel component in frontend/src/components/MetadataPanel.tsx
- [ ] T156 [US6] Display tempo in MetadataPanel component
- [ ] T157 [US6] Display key/scale in MetadataPanel component (gracefully handle missing values)
- [ ] T158 [US6] Display style in MetadataPanel component
- [ ] T159 [US6] Display complexity in MetadataPanel component
- [ ] T160 [US6] Sync MetadataPanel with loop state updates in frontend/src/App.tsx

**Checkpoint**: User Story 6 complete - User can view loop metadata

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality checks

### Accessibility

- [ ] T161 [P] Implement keyboard navigation across all components
- [ ] T162 [P] Add ARIA live regions for dynamic content announcements in frontend/src/App.tsx
- [ ] T163 [P] Implement reduced motion support (detect prefers-reduced-motion) in frontend/src/App.tsx
- [ ] T164 [P] Test with screen reader (NVDA/VoiceOver) and fix issues

### Performance Optimization

- [ ] T165 [P] Implement code splitting for Strudel library (lazy load on first audio action) in frontend/src/App.tsx
- [ ] T166 [P] Implement lazy loading for sample banks in frontend/src/audio/sampleBanks.ts
- [ ] T167 [P] Add memoization for pattern validation in frontend/src/pattern-generation/PatternValidator.ts
- [ ] T168 [P] Add pattern caching for unchanged tracks in frontend/src/services/PlaybackManager.ts
- [ ] T169 [P] Profile memory usage and optimize if exceeding 200MB in frontend/

### Security

- [ ] T170 [P] Implement input sanitization with DOMPurify in frontend/src/utils/validation.ts
- [ ] T171 [P] Add Content Security Policy headers in backend/src/server.ts
- [ ] T172 [P] Run npm audit and fix high/critical vulnerabilities
- [ ] T173 [P] Review pattern validation allowlist for security in frontend/src/pattern-generation/PatternValidator.ts

### Documentation

- [ ] T174 [P] Add JSDoc comments to all public interfaces in frontend/src/
- [ ] T175 [P] Create README.md at repo root with setup instructions
- [ ] T176 [P] Update quickstart.md with any implementation changes

### Testing

- [ ] T177 Run full test suite and achieve 80% overall coverage
- [ ] T178 Achieve 100% coverage for pattern parsing and state management
- [ ] T179 Run E2E tests on all browsers (Chrome, Firefox, Safari, Edge)
- [ ] T180 Performance test: Verify <5s full conversational turn (95th percentile)
- [ ] T181 Performance test: Verify 10+ minute continuous playback without dropouts
- [ ] T182 Stress test: Test 20+ sequential refinements without memory leaks

### Deployment

- [ ] T183 [P] Write deploy-local.sh script in scripts/
- [ ] T184 [P] Write setup-nginx.sh script in scripts/
- [ ] T185 [P] Write setup-pm2.sh script in scripts/
- [ ] T186 Test deployment on local Ubuntu server
- [ ] T187 Validate quickstart.md deployment instructions

### Final Validation

- [ ] T188 Validate all 7 user stories work independently
- [ ] T189 Validate acceptance scenarios from spec.md
- [ ] T190 User testing session with 3+ users
- [ ] T191 Address critical user feedback
- [ ] T192 Final constitution compliance check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-9)**: All depend on Foundational phase completion
  - US1 (Phase 3) - Loop Creation: Can start after Foundational ✅ MVP
  - US2 (Phase 4) - Refinement: Depends on US1 (needs loop to refine)
  - US5 (Phase 5) - Playback: Can start after Foundational (parallel with US1/US2)
  - US3 (Phase 6) - Mute: Depends on US1, US5 (needs loop and playback)
  - US4 (Phase 7) - Pattern View: Depends on US1 (needs loop to display)
  - US7 (Phase 8) - Questions: Depends on US1 (needs loop state to query)
  - US6 (Phase 9) - Metadata: Depends on US1 (needs loop metadata to display)
- **Polish (Phase 10)**: Depends on all desired user stories being complete

### User Story Dependencies

```
Foundation (Phase 2) → US1 (Phase 3) → US2 (Phase 4)
                           ↓
                       US5 (Phase 5) → US3 (Phase 6)
                           ↓
                       US4 (Phase 7)
                           ↓
                       US7 (Phase 8)
                           ↓
                       US6 (Phase 9)
```

### Critical Path for MVP

**MVP = User Story 1 (Loop Creation) + User Story 2 (Refinement) + User Story 5 (Playback)**

1. Complete Setup (Phase 1): T001-T020
2. Complete Foundational (Phase 2): T021-T053
3. Complete US1 (Phase 3): T054-T087
4. Complete US2 (Phase 4): T088-T106
5. Complete US5 (Phase 5): T107-T121
6. **STOP and VALIDATE MVP**: Test core conversational loop creation and refinement

### Parallel Opportunities

#### Within Setup (Phase 1)
All tasks marked [P] (T003-T020) can run in parallel after T001, T002

#### Within Foundational (Phase 2)
- Backend tasks (T022-T026) can run in parallel
- Frontend type tasks (T027-T033) can run in parallel
- Frontend validation tasks (T034-T037) can run in parallel
- Frontend utility tasks (T038-T042) can run in parallel
- Frontend config tasks (T043-T045) can run in parallel
- UI shell tasks (T052-T053) can run in parallel

#### Within User Story 1 (Phase 3)
- All test tasks (T054-T061) can run in parallel
- Backend API tasks (T062-T064) can run in parallel
- Frontend prompt tasks (T065-T066) can run in parallel
- Audio integration tasks (T076-T080) can be developed in parallel with services

#### Within User Story 2 (Phase 4)
- All test tasks (T088-T094) can run in parallel
- System prompts (T096) parallel with backend (T095)

#### Within User Story 5 (Phase 5)
- All test tasks (T107-T111) can run in parallel
- Audio services (T112-T116) can be developed in parallel with UI (T117-T121)

#### Within User Story 3 (Phase 6)
- All test tasks (T122-T125) can run in parallel

#### Within User Story 4 (Phase 7)
- All test tasks (T134-T136) can run in parallel

#### Within User Story 7 (Phase 8)
- All test tasks (T144-T146) can run in parallel
- Backend + prompts (T147-T148) can run in parallel

#### Within User Story 6 (Phase 9)
- All test tasks (T152-T154) can run in parallel

#### Within Polish (Phase 10)
- Most tasks (T161-T176) can run in parallel as they affect different areas

---

## Parallel Example: User Story 1 (MVP)

```bash
# Launch all tests for User Story 1 together:
Task: "Write unit test for intent classification in frontend/tests/unit/ConversationManager.test.ts"
Task: "Write unit test for LLM prompt generation in frontend/tests/unit/ConversationManager.test.ts"
Task: "Write unit test for pattern validation (valid) in frontend/tests/unit/PatternValidator.test.ts"
Task: "Write unit test for pattern validation (invalid) in frontend/tests/unit/PatternValidator.test.ts"
Task: "Write unit test for loop creation in frontend/tests/unit/LoopStateManager.test.ts"
Task: "Write integration test for loop creation in frontend/tests/integration/loopCreation.test.ts"
Task: "Write E2E test for loop creation in frontend/tests/e2e/loopCreation.spec.ts"

# Launch all backend API tasks together:
Task: "Implement POST /api/llm/generate-pattern in backend/src/routes/llm.ts"
Task: "Implement Claude API integration in backend/src/services/llmProxy.ts"
Task: "Implement OpenAI fallback in backend/src/services/llmProxy.ts"

# Launch all prompt/config tasks together:
Task: "Create Strudel examples in frontend/src/pattern-generation/prompts/strudelExamples.ts"
Task: "Create system prompts for creation in frontend/src/pattern-generation/prompts/systemPrompts.ts"
```

---

## Implementation Strategy

### MVP First (US1 + US2 + US5 Only)

1. Complete Phase 1: Setup (T001-T020)
2. Complete Phase 2: Foundational (T021-T053) **CRITICAL**
3. Complete Phase 3: User Story 1 (T054-T087)
4. Complete Phase 4: User Story 2 (T088-T106)
5. Complete Phase 5: User Story 5 (T107-T121)
6. **STOP and VALIDATE MVP**: Test core conversational loop creation, refinement, and playback control
7. Deploy/demo MVP if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add US1 → Test independently → MVP Core (loop creation)
3. Add US2 → Test independently → MVP Enhanced (refinement)
4. Add US5 → Test independently → MVP Complete (playback control) 🎯 **DEPLOY**
5. Add US3 → Test independently → Enhanced (mute control)
6. Add US4 → Test independently → Advanced (pattern view)
7. Add US7 → Test independently → Conversational (Q&A)
8. Add US6 → Test independently → Complete (metadata)
9. Polish → Final quality checks → Production Ready

### Parallel Team Strategy

With multiple developers after Foundational phase completes:

- **Developer A**: US1 (Loop Creation) - blocking for others
- **Developer B**: US5 (Playback Controls) - parallel with US1
- Once US1 complete:
  - **Developer A**: US2 (Refinement)
  - **Developer C**: US4 (Pattern View)
- Once US1 + US5 complete:
  - **Developer D**: US3 (Mute Control)
- Remaining stories (US6, US7) can proceed in parallel

---

## Task Summary

**Total Tasks**: 192

**Tasks by Phase**:
- Phase 1 (Setup): 20 tasks
- Phase 2 (Foundational): 33 tasks
- Phase 3 (US1 - Loop Creation): 34 tasks 🎯 MVP Core
- Phase 4 (US2 - Refinement): 19 tasks 🎯 MVP Enhanced
- Phase 5 (US5 - Playback): 15 tasks 🎯 MVP Complete
- Phase 6 (US3 - Mute): 12 tasks
- Phase 7 (US4 - Pattern View): 10 tasks
- Phase 8 (US7 - Questions): 8 tasks
- Phase 9 (US6 - Metadata): 9 tasks
- Phase 10 (Polish): 32 tasks

**MVP Scope** (Phases 1-5): 121 tasks
**Full Feature Scope** (All phases): 192 tasks

**Parallel Opportunities**: 78 tasks marked [P] can run in parallel within their phase

**Independent Test Criteria**:
- US1: Create loop from description → hear playback
- US2: Refine existing loop → hear targeted changes
- US5: Pause/resume playback → immediate response
- US3: Mute/unmute tracks → immediate audio change
- US4: View patterns → copy to clipboard
- US7: Ask questions → receive contextual answers
- US6: View metadata → accurate display

**Suggested MVP Scope**: Phases 1-5 (US1 + US2 + US5) = Core conversational music creation validated

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- TDD workflow: Write tests FIRST (ensure they fail) → Then implement
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution requires 80% overall coverage, 100% for pattern parsing and state management
- Performance targets: <5s full turn, <3s LLM API, <50ms playback controls
