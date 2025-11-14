# Research: Strudel Co-Composer Phase 0

**Branch**: `001-strudel-cocomposer-phase0` | **Date**: 2025-11-14
**Phase**: 0 - Research & Technical Discovery

## Overview

This document consolidates research findings for key technical decisions in the Strudel Co-Composer Phase 0 Prototype. All unknowns from the Technical Context have been resolved through dependency analysis, best practices research, and integration pattern investigation.

---

## 1. Strudel Integration Strategy

### Decision
Use Strudel via NPM packages (`@strudel.cycles/core`, `@strudel.cycles/webaudio`) with direct browser-side evaluation and Web Audio API playback.

### Rationale
- **Official Distribution**: Strudel is actively maintained on NPM with stable releases
- **Browser-Native**: Runs entirely client-side, no server-side audio processing needed
- **Pattern Language**: Provides the exact terse pattern syntax desired for LLM generation
- **Community**: Active Discord community and growing sample bank ecosystem
- **Performance**: Web Audio API provides low-latency playback suitable for interactive refinement

### Alternatives Considered
1. **Tone.js + Custom Pattern Parser**
   - Rejected: Would require building pattern language from scratch, defeating conversational simplicity
   - More control but significantly more implementation work

2. **Server-Side Audio Rendering (MIDI/DAW export)**
   - Rejected: Adds latency, requires audio file streaming, complicates deployment
   - Phase 0 needs immediate playback for conversational flow

3. **SuperCollider + OSC**
   - Rejected: Requires server-side SuperCollider installation, not suitable for web deployment
   - Too complex for prototype phase

### Integration Details
- Import `@strudel.cycles/core` for pattern evaluation and scheduling
- Import `@strudel.cycles/webaudio` for Web Audio API integration
- Load default Strudel samples + 3-5 curated community banks from Awesome Strudel repository
- Use `evaluate()` method to compile pattern strings to executable patterns
- Manage audio context lifecycle: handle browser autoplay restrictions, user gesture requirements

### References
- Strudel GitHub: https://github.com/tidalcycles/strudel
- Strudel Docs: https://strudel.cc/learn/
- Awesome Strudel (sample banks): https://github.com/tidalcycles/awesome-strudel

---

## 2. LLM Provider Selection & Prompt Engineering

### Decision
Primary: Anthropic Claude 3.5 Sonnet via API (with OpenAI GPT-4 Turbo as configurable alternative)

### Rationale
- **Structured Outputs**: Claude 3.5 Sonnet excels at following structured output formats (JSON with pattern code)
- **Code Generation**: Strong performance on code generation tasks, critical for Strudel pattern syntax
- **Context Window**: 200k token context allows including extensive Strudel examples in system prompt
- **Response Time**: Typically <2s for pattern generation requests (meets <3s target)
- **Cost**: ~$3 per million input tokens, ~$15 per million output tokens (reasonable for prototype)

### Alternatives Considered
1. **OpenAI GPT-4 Turbo**
   - Kept as configurable alternative via environment variable
   - Similar capabilities, slightly different prompting style
   - Provides fallback if Claude API issues occur

2. **Local LLMs (Llama, Mistral)**
   - Rejected for Phase 0: Requires local GPU infrastructure, complicates Ubuntu deployment
   - Consider for Phase 1+ if API costs become prohibitive

3. **Fine-Tuned Model**
   - Rejected for Phase 0: No training data yet, expensive, time-consuming
   - Consider after Phase 0 if pattern generation quality issues persist

### Prompt Engineering Best Practices
Based on research into LLM code generation and Strudel documentation:

**System Prompt Structure**:
1. **Role Definition**: "You are a musical collaborator helping create Strudel patterns..."
2. **Context Injection**: Current loop state (tempo, key, existing patterns)
3. **Syntax Examples**: 10-15 curated Strudel pattern examples covering drums, bass, chords
4. **Response Format**: Strict JSON schema with fields: `trackName`, `newPattern`, `explanation`, `metadataChanges`
5. **Constraints**: Phase 0 limitations (3 fixed tracks, single loop)
6. **Musical Guidance**: Terminology definitions (swing, density, groove, complexity)

**Few-Shot Examples**:
- Include 3-5 example user requests with ideal pattern outputs
- Cover common refinement types: density changes, swing, mood shifts
- Demonstrate explanation style: "I reduced hi-hat frequency for a more spacious feel..."

**Validation Strategy**:
- Always validate LLM response against JSON schema before processing
- Validate generated Strudel pattern syntax using PatternValidator before evaluation
- Fall back to last working pattern if validation fails

### References
- Claude API Docs: https://docs.anthropic.com/claude/docs
- Prompt Engineering Guide: https://www.promptingguide.ai/
- Strudel Pattern Reference: https://strudel.cc/learn/patterns

---

## 3. State Management Architecture

### Decision
Use Zustand for global state management with immutable updates via Immer

### Rationale
- **Simplicity**: Zustand is minimal boilerplate compared to Redux, aligns with constitution's "clarity over cleverness"
- **TypeScript Support**: First-class TypeScript integration, enforces type safety at state boundaries
- **Performance**: No unnecessary re-renders, uses selectors for efficient updates
- **DevTools**: Redux DevTools integration available for debugging
- **Immutability**: Integrates seamlessly with Immer for immutable state updates

### Alternatives Considered
1. **React Context API Only**
   - Rejected: Performance concerns with frequent loop state updates (every pattern change)
   - Context re-renders all consumers, inefficient for rapid playback updates

2. **Redux Toolkit**
   - Rejected: Too much boilerplate for Phase 0 scope (3 entities, simple state)
   - Zustand provides 80% of benefits with 20% of complexity

3. **Jotai/Recoil (Atomic State)**
   - Rejected: Overkill for Phase 0, atomic state model not needed for centralized loop state
   - Consider for Phase 1+ if multi-section parallelism needed

### State Structure
```typescript
interface GlobalState {
  // Core loop state (single source of truth)
  loop: Loop | null;

  // Conversation history for context
  conversationHistory: ConversationTurn[];

  // Playback control
  playbackState: 'playing' | 'paused' | 'stopped';

  // UI state
  isProcessing: boolean;
  error: UserFacingError | null;

  // Track mute state (separate for quick toggling)
  muteState: Record<TrackName, boolean>;

  // Actions
  setLoop: (loop: Loop) => void;
  updateTrackPattern: (trackName: string, pattern: string) => void;
  toggleMute: (trackName: string) => void;
  setPlaybackState: (state: PlaybackState) => void;
  addConversationTurn: (turn: ConversationTurn) => void;
  setError: (error: UserFacingError | null) => void;
}
```

### Immutability Strategy
- Use Immer middleware for Zustand: `immer(set => ({ ... }))`
- All state mutations create new objects, no direct property modification
- Example: `set(state => { state.loop.tracks.drums.pattern = newPattern })` (Immer handles immutability)

### References
- Zustand Docs: https://github.com/pmndrs/zustand
- Immer Docs: https://immerjs.github.io/immer/

---

## 4. Pattern Validation Strategy

### Decision
Multi-stage validation: Schema validation → Syntax parsing → Complexity analysis → Test evaluation

### Rationale
- **Safety First**: Never evaluate unvalidated patterns (prevents code injection, crashes)
- **User Experience**: Catch errors early with actionable messages, preserve last working state
- **Performance**: Fast validation (<10ms) before expensive Strudel evaluation
- **Debugging**: Validation errors provide exact syntax error location and fix suggestions

### Validation Stages

**Stage 1: Schema Validation**
- Validate LLM response against expected JSON schema
- Check required fields: `trackName`, `newPattern`, `explanation`
- Type checking: ensure `newPattern` is string, `trackName` is valid enum

**Stage 2: Strudel Syntax Parsing**
- Parse pattern string using Strudel's internal parser (if available)
- Fallback: Regex-based validation against Strudel syntax allowlist
- Detect common errors: unclosed quotes, mismatched parentheses, invalid function names
- Allowlist approach: only permit known Strudel functions (`s()`, `note()`, `sound()`, etc.)

**Stage 3: Complexity Analysis**
- Estimate pattern complexity: count nested structures, function calls, event density
- Reject patterns exceeding complexity threshold (prevents performance issues)
- Scoring: events per cycle, nesting depth, function call count

**Stage 4: Test Evaluation (Sandbox)**
- Attempt to evaluate pattern in isolated context
- Catch runtime errors before applying to main playback
- Timeout after 100ms (validation must be fast)

### Error Handling
If validation fails:
1. Log error with full context (user input, LLM response, validation stage)
2. Preserve last working loop state (rollback)
3. Generate user-friendly error message: "The drum pattern has invalid syntax near 'bd)'. Did you mean 's(\"bd\")'?"
4. Retry LLM request with error feedback (up to 2 retries)

### Security Considerations
- Allowlist-based validation prevents code injection
- No `eval()` or `Function()` constructor used outside Strudel's controlled evaluation
- Patterns cannot access browser APIs, localStorage, or network
- Content Security Policy enforces script-src restrictions

### References
- Strudel Parser (explore codebase): https://github.com/tidalcycles/strudel/tree/main/packages/core
- Input Validation Best Practices: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html

---

## 5. Testing Strategy & Tools

### Decision
Test pyramid: Jest + React Testing Library (unit/integration) + Playwright (E2E) + Mock Service Worker (API mocking)

### Rationale
- **Jest**: Industry standard for JavaScript/TypeScript testing, excellent TypeScript support
- **React Testing Library**: Enforces testing user-facing behavior (not implementation details), aligns with accessibility goals
- **Playwright**: Cross-browser E2E testing, better performance than Selenium/Cypress for small test suites
- **MSW**: Mock LLM API responses at network level, realistic testing without API costs

### Test Coverage Targets (from Constitution)
- **Overall**: 80% code coverage
- **Critical Paths**: 100% coverage for pattern parsing, loop state management, validation
- **Pyramid Distribution**: 60% unit, 30% integration, 10% E2E

### Unit Testing Focus
**What to Test**:
- Pattern validation logic (valid/invalid syntax detection)
- Loop state mutations (create, update, rollback)
- Intent classification (creation vs refinement vs question)
- Utility functions (retry logic, timeout handling, error formatting)

**Testing Approach**:
- Pure functions tested with direct assertions
- State managers tested with before/after state comparisons
- Error paths explicitly tested (timeouts, invalid inputs, API failures)

### Integration Testing Focus
**What to Test**:
- Full pattern generation flow: user input → LLM mock → validation → state update
- Loop refinement flow: modify existing pattern → verify only target track changes
- Error recovery: invalid LLM response → rollback to last working state
- Playback integration: pattern update → Strudel evaluation → audio context state

**Mocking Strategy**:
- Mock LLM API with MSW: define handlers for common request types
- Mock Strudel evaluation: spy on `evaluate()` calls, return pre-compiled patterns
- Mock Web Audio API: stub AudioContext methods, avoid real audio in tests

### E2E Testing Focus
**What to Test**:
- Happy path: User creates loop → refines 3 times → mutes/unmutes tracks → success
- Error path: User requests invalid change → sees error → previous state preserved
- Performance: Measure response time from user input to playback update

**Test Environment**:
- Run against local dev server (frontend + backend)
- Use Playwright's built-in test runner
- Headless mode for CI, headed mode for debugging

### Continuous Integration
- Run all tests on every PR (GitHub Actions)
- Fail build if coverage drops below 80%
- Fail build if any test fails
- Generate coverage reports and comment on PR

### TDD Workflow (from Constitution)
1. Write failing test describing desired behavior
2. Get approval/review (for significant features)
3. Run test suite, verify new test fails
4. Implement minimal code to pass test
5. Refactor while keeping tests green
6. Commit with test + implementation together

### References
- Jest Docs: https://jestjs.io/docs/getting-started
- React Testing Library: https://testing-library.com/docs/react-testing-library/intro/
- Playwright Docs: https://playwright.dev/
- MSW Docs: https://mswjs.io/

---

## 6. Performance Optimization Techniques

### Decision
Multi-pronged approach: Code splitting, memoization, Web Workers (if needed), sample bank lazy loading

### Rationale
Performance targets from constitution:
- <5s full conversational turn (user input → playback update)
- <3s LLM API response
- <50ms playback control latency
- <200MB heap for core app logic

### Optimization Strategies

**1. Code Splitting & Lazy Loading**
- Lazy load Strudel library until user initiates first audio action
- Lazy load sample banks: initially load only drums, load bass/chords on demand
- Split LLM client code from main bundle (only load when user sends first message)
- Route-based splitting (if Phase 1+ adds multiple pages)

**Implementation**:
```typescript
// Lazy load Strudel
const StrudelIntegration = React.lazy(() => import('./audio/StrudelIntegration'));

// Lazy load sample banks
async function loadSampleBank(bankName: string) {
  return import(`./audio/samples/${bankName}.json`);
}
```

**2. Memoization & Caching**
- Memoize expensive computations: pattern complexity analysis, validation results
- Cache compiled Strudel patterns for unchanged tracks (don't re-evaluate)
- Use React.memo for components that receive frequent prop updates but rarely change visually

**Implementation**:
```typescript
// Memoize pattern validation
const cachedValidate = memoize((pattern: string) => PatternValidator.validate(pattern));

// Cache compiled patterns
const patternCache = new Map<string, CompiledPattern>();
```

**3. Web Workers for Non-Blocking Operations**
- Offload pattern validation to Web Worker (if validation takes >50ms)
- Offload LLM response parsing to Web Worker for large responses
- Keep main thread responsive during processing

**Decision**: Only implement if profiling shows UI blocking (Phase 0 patterns are simple, likely not needed)

**4. Debouncing & Request Batching**
- Debounce user text input (500ms) to prevent API flooding
- Batch rapid state updates before triggering re-renders
- Queue LLM requests if user sends multiple messages quickly (process sequentially)

**Implementation**:
```typescript
// Debounce user input
const debouncedProcessMessage = debounce(processUserMessage, 500);

// Queue requests
const requestQueue = new PQueue({ concurrency: 1 });
```

**5. Memory Management**
- Limit conversation history to last 20 turns (prevent unbounded growth)
- Unload unused sample banks after 5 minutes of inactivity
- Clear audio buffers when playback stopped
- Monitor memory usage in development mode, alert if approaching 200MB limit

### Performance Monitoring
- Track response time metrics: LLM API latency, pattern validation time, state update time
- Monitor memory usage: heap size, audio buffer size
- Alert on performance regression: >10% increase in P95 response time

### References
- React Performance Optimization: https://react.dev/learn/render-and-commit
- Web Workers: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API
- Web Audio Performance: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices

---

## 7. Deployment Architecture (Local Ubuntu)

### Decision
Nginx reverse proxy → Node.js Express backend → Static frontend, with PM2 process management

### Rationale
- **Security**: Nginx handles SSL/TLS termination, rate limiting, static file serving efficiently
- **Separation**: Backend only handles LLM API proxying, frontend is pre-built static assets
- **Reliability**: PM2 ensures backend auto-restarts on crashes, logs management
- **Simplicity**: Single Ubuntu server hosts everything, no cloud dependencies for Phase 0

### Deployment Flow

**1. Build Process**
```bash
# Build frontend
cd frontend && npm run build
# Output: frontend/dist/ (static HTML/CSS/JS)

# Build backend
cd backend && npm run build
# Output: backend/dist/ (compiled TypeScript → JavaScript)
```

**2. Nginx Configuration**
- Serve frontend static files from `frontend/dist/`
- Proxy `/api/*` requests to Node.js backend (localhost:3000)
- Serve sample banks from `frontend/dist/samples/` with long cache headers (1 year)
- Enable gzip compression for static assets

**3. Backend Process Management**
- PM2 starts backend: `pm2 start backend/dist/server.js`
- Auto-restart on crashes, log rotation, environment variable management
- PM2 startup script runs on Ubuntu boot

**4. Environment Variables**
```bash
# backend/.env
LLM_PROVIDER=claude              # or "openai"
CLAUDE_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...            # fallback
PORT=3000
NODE_ENV=production
RATE_LIMIT_WINDOW_MS=60000       # 1 minute
RATE_LIMIT_MAX_REQUESTS=20       # 20 requests per minute
```

### Security Considerations
- API keys never exposed to frontend (backend proxy hides them)
- Nginx rate limiting prevents API abuse
- HTTPS recommended for production (Let's Encrypt certificate)
- Content Security Policy headers configured in Nginx

### Monitoring & Logs
- PM2 logs: `pm2 logs strudel-backend`
- Nginx access logs: `/var/log/nginx/access.log`
- Application logs: Structured JSON logged to files, rotate daily

### Update Process
```bash
# Deployment script: scripts/deploy-local.sh
git pull origin main
cd frontend && npm install && npm run build
cd backend && npm install && npm run build
pm2 restart strudel-backend
```

### References
- Nginx Docs: https://nginx.org/en/docs/
- PM2 Docs: https://pm2.keymetrics.io/docs/usage/quick-start/
- Node.js Best Practices: https://github.com/goldbergyoni/nodebestpractices

---

## 8. Accessibility Implementation

### Decision
WCAG 2.1 AA compliance with keyboard navigation, ARIA labels, and screen reader support

### Rationale
- Constitution mandates accessibility: keyboard navigation, screen reader support, reduced motion
- Inclusive design: musicians with disabilities should be able to use conversational music creation
- Legal compliance: Many jurisdictions require WCAG 2.1 AA for web applications

### Accessibility Features

**1. Keyboard Navigation**
- All controls accessible via Tab key (proper tab order)
- Enter/Space activates buttons
- Escape closes dialogs/modals
- Arrow keys navigate between pattern view sections

**2. Screen Reader Support**
- ARIA labels for all interactive elements: "Play button", "Mute drums track", "Pattern view for drums"
- Live regions for dynamic content: "Pattern updated: drums pattern simplified"
- Role annotations: `role="button"`, `role="region"`, `role="status"`
- Focus management: move focus to new content when pattern updates

**3. Visual Accessibility**
- High contrast mode support (detect system preference)
- Playback state visually indicated: color + icon + text (not color alone)
- Mute state visually indicated: color + icon + strikethrough
- Focus indicators clearly visible (2px outline, high contrast)

**4. Reduced Motion**
- Detect `prefers-reduced-motion` system preference
- Disable animations/transitions if enabled
- Replace smooth scrolling with instant scrolling

**5. Error Handling**
- Error messages announced to screen readers (ARIA live regions)
- Errors displayed with clear visual indicators
- Actionable error messages (what went wrong + how to fix)

### Implementation Details
```typescript
// Detect reduced motion
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ARIA live region for dynamic updates
<div role="status" aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>

// Keyboard navigation
<button
  onClick={handlePlay}
  onKeyDown={(e) => e.key === 'Enter' && handlePlay()}
  aria-label="Play loop"
>
  Play
</button>
```

### Testing Strategy
- Manual testing with keyboard only (no mouse)
- Screen reader testing: NVDA (Windows), VoiceOver (macOS)
- Automated accessibility audits: axe-core, Lighthouse
- Color contrast validation: WCAG contrast checker

### References
- WCAG 2.1 Guidelines: https://www.w3.org/WAI/WCAG21/quickref/
- ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/
- React Accessibility Docs: https://react.dev/learn/accessibility

---

## Summary of Key Decisions

All technical unknowns from the Technical Context have been resolved:

| Technology Area | Decision | Status |
|----------------|----------|--------|
| Music Pattern Engine | Strudel via NPM (@strudel.cycles/core, @strudel.cycles/webaudio) | ✅ Resolved |
| LLM Provider | Claude 3.5 Sonnet (primary), GPT-4 Turbo (fallback) | ✅ Resolved |
| State Management | Zustand + Immer for immutable updates | ✅ Resolved |
| Pattern Validation | Multi-stage: schema → syntax → complexity → test eval | ✅ Resolved |
| Testing | Jest + React Testing Library + Playwright + MSW | ✅ Resolved |
| Performance | Code splitting, memoization, lazy loading, debouncing | ✅ Resolved |
| Deployment | Nginx + Node.js + PM2 on Ubuntu | ✅ Resolved |
| Accessibility | WCAG 2.1 AA, keyboard nav, screen reader, reduced motion | ✅ Resolved |

All decisions align with constitutional principles and support the Phase 0 success criteria.

---

**Next Step**: Proceed to Phase 1 (Design & Contracts) - Generate data model, API contracts, and quickstart documentation.
