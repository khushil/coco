# Quickstart: Strudel Co-Composer Phase 0

**Branch**: `001-strudel-cocomposer-phase0` | **Date**: 2025-11-14
**Audience**: Developers implementing Phase 0 prototype

## Overview

This quickstart guide provides step-by-step instructions for setting up the development environment, running the application locally, and understanding the key implementation workflows for the Strudel Co-Composer Phase 0 Prototype.

---

## Prerequisites

**Required Software**:
- Node.js 20+ LTS ([download](https://nodejs.org/))
- npm 9+ (comes with Node.js)
- Git ([download](https://git-scm.com/))
- Modern web browser (Chrome, Firefox, Safari, or Edge - latest 2 versions)

**For Ubuntu Deployment** (optional):
- Ubuntu 22.04+ LTS
- Nginx ([install](https://nginx.org/en/docs/install.html))
- PM2 (`npm install -g pm2`)

**LLM API Keys** (choose one):
- Anthropic Claude API key ([get key](https://console.anthropic.com/))
- OpenAI API key ([get key](https://platform.openai.com/api-keys))

---

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url> strudel-cocomposer
cd strudel-cocomposer
git checkout 001-strudel-cocomposer-phase0
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create `backend/.env` file:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```bash
# LLM Configuration
LLM_PROVIDER=claude              # or "openai"
CLAUDE_API_KEY=sk-ant-...        # Your Anthropic API key
OPENAI_API_KEY=sk-...            # Your OpenAI API key (if using GPT)

# Server Configuration
PORT=3000
NODE_ENV=development

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000       # 1 minute
RATE_LIMIT_MAX_REQUESTS=20       # 20 requests per minute

# Logging
LOG_LEVEL=debug                  # debug, info, warn, error
```

⚠️ **Security Warning**: Never commit `.env` file to version control. Add to `.gitignore`.

### 4. Verify Setup

```bash
# Test backend
cd backend
npm run test

# Test frontend
cd ../frontend
npm run test
```

---

## Running Locally (Development Mode)

### Start Backend Server

```bash
cd backend
npm run dev
```

Expected output:
```
[INFO] Backend server starting...
[INFO] LLM Provider: claude
[INFO] Server listening on http://localhost:3000
```

### Start Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Access Application

Open browser to `http://localhost:5173`

**First-Time Experience**:
1. Click "Enable Audio" button (required for browser audio permission)
2. Enter a loop description: "Make a chill lo-fi loop at 80 BPM"
3. Wait 2-3 seconds for pattern generation
4. Loop should start playing automatically
5. Try refinement: "Make the drums less busy"

---

## Project Structure

```
strudel-cocomposer/
├── backend/
│   ├── src/
│   │   ├── server.ts              # Express server entry point
│   │   ├── routes/
│   │   │   └── llm.ts             # LLM API proxy routes
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   ├── requestLogger.ts
│   │   │   └── rateLimiter.ts
│   │   ├── services/
│   │   │   └── llmProxy.ts        # LLM API client
│   │   └── config/
│   │       └── env.ts             # Environment config
│   ├── tests/                     # Backend tests
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/            # React UI components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── TrackMixer.tsx
│   │   │   ├── PatternView.tsx
│   │   │   ├── MetadataPanel.tsx
│   │   │   └── ErrorDisplay.tsx
│   │   ├── services/              # Application services
│   │   │   ├── ConversationManager.ts
│   │   │   ├── LoopStateManager.ts
│   │   │   └── PlaybackManager.ts
│   │   ├── pattern-generation/    # Pattern generation subsystem
│   │   │   ├── LLMClient.ts
│   │   │   ├── PatternGenerator.ts
│   │   │   ├── PatternValidator.ts
│   │   │   └── prompts/
│   │   │       ├── systemPrompts.ts
│   │   │       └── strudelExamples.ts
│   │   ├── audio/                 # Audio playback engine
│   │   │   ├── StrudelIntegration.ts
│   │   │   ├── AudioContextManager.ts
│   │   │   └── sampleBanks.ts
│   │   ├── types/                 # TypeScript types
│   │   ├── utils/                 # Utilities
│   │   ├── state/                 # Zustand store
│   │   ├── hooks/                 # React hooks
│   │   ├── config/                # Config
│   │   └── App.tsx                # Root component
│   ├── public/
│   │   └── samples/               # Strudel sample banks
│   ├── tests/                     # Frontend tests
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── specs/
│   └── 001-strudel-cocomposer-phase0/
│       ├── spec.md                # Feature specification
│       ├── plan.md                # Implementation plan (this command output)
│       ├── research.md            # Technical research
│       ├── data-model.md          # Data model
│       ├── quickstart.md          # This file
│       └── contracts/             # API contracts
│
├── scripts/                       # Deployment scripts
├── nginx/                         # Nginx config
└── .github/workflows/             # CI/CD
```

---

## Key Implementation Workflows

### Workflow 1: Initial Loop Creation

**User Flow**:
1. User enters: "Make a chill lo-fi loop at 80 BPM"
2. Loop with 3 tracks is generated and plays automatically

**Implementation Steps**:

```typescript
// 1. User input captured in ChatInterface component
const handleUserMessage = async (message: string) => {
  // Send to ConversationManager
  await conversationManager.processUserMessage(message);
};

// 2. ConversationManager classifies intent
const intent = conversationManager.classifyIntent(message);
// → 'creation'

// 3. Generate LLM prompt with system context
const prompt = conversationManager.generateLLMPrompt(
  message,
  null,  // No existing loop
  conversationHistory
);

// 4. Call LLM API via backend proxy
const response = await llmClient.generatePattern(prompt);
// → { metadata: { tempo: 80, style: "chill lo-fi", ... }, tracks: { drums: "...", bass: "...", chords: "..." }, explanation: "..." }

// 5. Validate all 3 patterns
const validationResults = Object.entries(response.tracks).map(([trackName, pattern]) =>
  patternValidator.validate(pattern)
);

if (validationResults.every(r => r.isValid)) {
  // 6. Create loop in state
  const loop = loopStateManager.createLoop(response.metadata, response.tracks);

  // 7. Start playback
  playbackManager.play(loop);

  // 8. Add conversation turn
  conversationManager.addConversationTurn({
    userMessage: message,
    assistantResponse: response.explanation,
    intent: 'creation',
    affectedTracks: ['drums', 'bass', 'chords'],
    success: true
  });
} else {
  // Handle validation error, retry LLM request
}
```

**Key Files to Implement**:
- `frontend/src/services/ConversationManager.ts`
- `frontend/src/services/LoopStateManager.ts`
- `frontend/src/services/PlaybackManager.ts`
- `frontend/src/pattern-generation/LLMClient.ts`
- `frontend/src/pattern-generation/PatternValidator.ts`
- `frontend/src/audio/StrudelIntegration.ts`

---

### Workflow 2: Pattern Refinement

**User Flow**:
1. User enters: "Make the drums less busy"
2. Only drum pattern is updated, other tracks unchanged
3. Playback continues with updated drum pattern

**Implementation Steps**:

```typescript
// 1. Classify intent → 'refinement'
const intent = conversationManager.classifyIntent(message);

// 2. Generate refinement prompt with current loop context
const prompt = conversationManager.generateLLMPrompt(
  message,
  currentLoop,  // Include current state
  conversationHistory
);

// 3. Call LLM API
const response = await llmClient.refinePattern(prompt);
// → { trackName: 'drums', newPattern: "...", explanation: "..." }

// 4. Validate new pattern
const validation = patternValidator.validate(response.newPattern);

if (validation.isValid) {
  // 5. Snapshot current loop (for rollback)
  globalState.lastWorkingLoop = currentLoop;

  // 6. Update only affected track
  const result = loopStateManager.updateTrackPattern(
    response.trackName,
    response.newPattern
  );

  if (result.success) {
    // 7. Update playback immediately
    playbackManager.updatePattern(response.trackName, response.newPattern);

    // 8. Add conversation turn
    conversationManager.addConversationTurn({
      userMessage: message,
      assistantResponse: response.explanation,
      intent: 'refinement',
      affectedTracks: [response.trackName],
      success: true
    });
  }
} else {
  // Handle validation error, rollback to last working loop
  loopStateManager.rollbackToLastWorking();
}
```

**Key Considerations**:
- Preserve last working loop before each update (for rollback)
- Update playback within 1 loop cycle (typically 4 bars)
- Provide clear explanations for all changes

---

### Workflow 3: Error Handling & Rollback

**Error Scenarios**:
- LLM API timeout (>3 seconds)
- Invalid Strudel syntax in generated pattern
- Pattern complexity exceeds threshold
- Web Audio API error

**Implementation Strategy**:

```typescript
// Wrap LLM calls with timeout and retry
try {
  const response = await llmClient.withTimeout(
    () => llmClient.withRetry(
      () => llmClient.generatePattern(prompt),
      2  // Max 2 retries
    ),
    3000  // 3 second timeout
  );
} catch (error) {
  // 1. Preserve last working state
  if (currentLoop) {
    loopStateManager.rollbackToLastWorking();
  }

  // 2. Generate user-friendly error
  const userError = conversationManager.handleError(error, {
    userInput: message,
    loopState: currentLoop
  });
  // → { title: "Couldn't Update Pattern", message: "The drum pattern request timed out...", actionable: "Try a simpler description." }

  // 3. Display error in UI
  globalState.setError(userError);

  // 4. Log error with context
  logger.error('Pattern generation failed', {
    error,
    userMessage: message,
    loopId: currentLoop?.id,
    timestamp: new Date()
  });

  // 5. Add failed conversation turn
  conversationManager.addConversationTurn({
    userMessage: message,
    assistantResponse: `Error: ${userError.message}`,
    intent: classifiedIntent,
    affectedTracks: [],
    success: false,
    error
  });
}
```

**Error Recovery Flow**:
1. Detect error (timeout, validation failure, API error)
2. Rollback to `lastWorkingLoop` (preserve working state)
3. Generate actionable user-facing error message
4. Log error with full context for debugging
5. Continue playback with previous working state
6. Allow user to retry with different description

---

## Testing

### Run Unit Tests

```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test

# With coverage
npm run test:coverage
```

### Run Integration Tests

```bash
cd frontend
npm run test:integration
```

### Run E2E Tests

```bash
# Start servers first
cd backend && npm run dev &
cd frontend && npm run dev &

# Run Playwright tests
cd frontend
npm run test:e2e
```

### Manual Testing Checklist

- [ ] Initial loop creation succeeds within 5 seconds
- [ ] Pattern refinement updates correct track
- [ ] Mute/unmute responds within 1 playback cycle
- [ ] Pattern view displays current patterns accurately
- [ ] Error handling preserves last working state
- [ ] Playback continues for 10+ minutes without dropouts
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Screen reader announces dynamic updates

---

## Common Development Tasks

### Add New Strudel Sample Bank

1. Download sample bank JSON from [Awesome Strudel](https://github.com/tidalcycles/awesome-strudel)
2. Place in `frontend/public/samples/<bank-name>.json`
3. Update `frontend/src/audio/sampleBanks.ts`:
   ```typescript
   export const SAMPLE_BANKS = [
     'RolandTR808',
     'RolandTR909',
     'YourNewBank',  // Add here
   ];
   ```
4. Strudel patterns can now use: `.bank('YourNewBank')`

### Add New LLM Prompt Example

Update `frontend/src/pattern-generation/prompts/strudelExamples.ts`:

```typescript
export const STRUDEL_EXAMPLES = [
  // Existing examples...
  {
    description: "techno beat at 128 BPM",
    patterns: {
      drums: 's("bd*4, ~ ~ sd ~, [~ hh]*8").bank("RolandTR909")',
      bass: 'note("c1 ~ c2 ~").s("sawtooth").lpf(400)',
      chords: 'note("<cm7 fm7>").voicing().s("sawtooth").lpf(1200)'
    },
    explanation: "Driving 4-on-the-floor techno groove..."
  }
];
```

### Update Validation Rules

Modify `frontend/src/pattern-generation/PatternValidator.ts`:

```typescript
// Adjust complexity threshold
const MAX_COMPLEXITY_SCORE = 80;  // Increase/decrease as needed

// Add new allowlisted Strudel functions
const ALLOWED_FUNCTIONS = [
  's', 'note', 'sound', 'bank', 'lpf', 'hpf', 'voicing',
  'YourNewFunction',  // Add here
];
```

### Add Logging

Use structured logger in `frontend/src/utils/logger.ts`:

```typescript
import { logger } from '@/utils/logger';

logger.info('Loop created', {
  loopId: loop.id,
  tempo: loop.metadata.tempo,
  style: loop.metadata.style
});

logger.error('Pattern validation failed', {
  pattern,
  errors: validation.errors,
  trackName
});
```

---

## Deployment (Ubuntu Server)

### Initial Deployment

1. **Clone and build on server**:
   ```bash
   ssh user@your-ubuntu-server
   git clone <repo-url> /opt/strudel-cocomposer
   cd /opt/strudel-cocomposer
   git checkout 001-strudel-cocomposer-phase0

   # Install dependencies and build
   cd backend && npm install && npm run build
   cd ../frontend && npm install && npm run build
   ```

2. **Configure environment**:
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with production values
   ```

3. **Setup Nginx**:
   ```bash
   sudo cp nginx/strudel-cocomposer.conf /etc/nginx/sites-available/
   sudo ln -s /etc/nginx/sites-available/strudel-cocomposer.conf /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

4. **Start backend with PM2**:
   ```bash
   cd /opt/strudel-cocomposer/backend
   pm2 start npm --name "strudel-backend" -- start
   pm2 save
   pm2 startup  # Follow instructions
   ```

5. **Access application**:
   Open browser to `http://your-server-ip`

### Update Deployment

```bash
cd /opt/strudel-cocomposer
./scripts/deploy-local.sh
```

Or manually:
```bash
git pull origin 001-strudel-cocomposer-phase0
cd frontend && npm install && npm run build
cd ../backend && npm install && npm run build
pm2 restart strudel-backend
```

---

## Troubleshooting

### "Audio context is suspended" Error

**Cause**: Browser requires user gesture to enable audio

**Solution**: Ensure "Enable Audio" button is clicked before attempting playback

```typescript
// In AudioContextManager
if (audioContext.state === 'suspended') {
  await audioContext.resume();
}
```

### LLM API Timeout

**Cause**: LLM API response takes >3 seconds

**Solutions**:
- Increase timeout in `backend/.env`: `LLM_TIMEOUT=5000`
- Simplify system prompt (reduce token count)
- Switch to faster model (Claude Haiku instead of Sonnet)

### Pattern Validation Fails Repeatedly

**Cause**: LLM generating invalid Strudel syntax

**Solutions**:
- Review system prompt in `frontend/src/pattern-generation/prompts/systemPrompts.ts`
- Add more Strudel syntax examples to prompt
- Check Strudel version compatibility (update if outdated)

### Memory Leak During Playback

**Cause**: Audio buffers or state not cleaned up

**Solutions**:
- Ensure `stopPlayback()` clears audio buffers
- Limit conversation history to 20 turns
- Monitor memory usage in dev tools (should stay <200MB)

---

## Additional Resources

- **Strudel Documentation**: https://strudel.cc/learn/
- **React Documentation**: https://react.dev/
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **Zustand Documentation**: https://github.com/pmndrs/zustand
- **Claude API Docs**: https://docs.anthropic.com/claude/docs
- **Web Audio API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

---

## Next Steps

After completing the Phase 0 implementation:

1. **Run `/speckit.tasks`** to generate dependency-ordered implementation tasks
2. **Follow TDD workflow**: Write tests → Get approval → Implement
3. **Track progress** using generated `tasks.md` checklist
4. **Deploy locally** for user testing
5. **Gather feedback** to inform Phase 1 enhancements

**Success Criteria Reminder**:
- 90% of users create loop within 5 conversational turns
- 95th percentile response time <5 seconds
- Zero crashes in 30-minute test sessions
- All 7 user stories validated end-to-end

---

**Status**: Quickstart documentation complete and ready for implementation.
