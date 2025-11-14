# Strudel Co-Composer - Phase 0 Prototype

A conversational interface for creating music loops using Strudel patterns, powered by LLMs (Claude 3.5 Sonnet / GPT-4 Turbo).

## Overview

Strudel Co-Composer allows users to create, refine, and play music loops through natural language conversation. Simply describe the music you want, and the AI will generate Strudel patterns for drums, bass, and chords.

**Phase 0 Status:** MVP Complete ✅
- User Story 1: Loop Creation
- User Story 2: Pattern Refinement
- User Story 5: Playback Controls

## Features

### Core Functionality
- 🎵 **Conversational Loop Creation**: Describe loops in natural language
- 🔄 **Pattern Refinement**: Modify existing loops with follow-up requests
- ▶️ **Audio Playback**: Play, pause, and stop generated loops
- 🔇 **Track Control**: Mute/unmute individual tracks (drums, bass, chords)
- 📝 **Conversation History**: View past interactions (up to 20 turns)
- ⚠️ **Error Handling**: User-friendly error messages with actionable guidance

### Technical Features
- TypeScript strict mode throughout
- Comprehensive type safety with Zod validation
- Pattern validation (syntax, complexity, security)
- Retry logic with exponential backoff
- Rate limiting (20 requests/minute)
- Structured JSON logging
- State management with Zustand + Immer
- Responsive UI with Tailwind CSS

## Project Structure

```
coco/
├── backend/              # Node.js Express server
│   ├── src/
│   │   ├── config/       # Environment and configuration
│   │   ├── middleware/   # Request logging, rate limiting, errors
│   │   ├── routes/       # LLM API endpoints
│   │   ├── services/     # ClaudeService, OpenAIService, LLMProxy
│   │   └── types/        # TypeScript type definitions
│   └── package.json
│
├── frontend/             # React + Vite application
│   ├── src/
│   │   ├── components/   # UI components
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── EnableAudioButton.tsx
│   │   │   └── ErrorDisplay.tsx
│   │   ├── services/     # Business logic services
│   │   │   ├── audio/    # Strudel integration, playback
│   │   │   ├── ConversationManager.ts
│   │   │   ├── LoopStateManager.ts
│   │   │   └── PatternGenerator.ts
│   │   ├── state/        # Zustand global state
│   │   ├── types/        # TypeScript interfaces
│   │   ├── utils/        # Utilities (logger, retry, validation)
│   │   ├── config/       # Configuration constants
│   │   └── App.tsx       # Main application orchestration
│   └── package.json
│
├── scripts/              # Deployment scripts
├── nginx/                # Nginx configuration
└── .github/workflows/    # CI/CD pipelines
```

## Getting Started

### Prerequisites
- Node.js 20+ LTS
- npm or yarn
- Claude API key (from Anthropic) OR OpenAI API key

### Installation

1. **Clone the repository**
```bash
cd coco
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Configure environment variables**

Create `backend/.env`:
```env
# LLM Configuration
LLM_PROVIDER=claude          # or 'openai'
CLAUDE_API_KEY=your-key-here # Get from console.anthropic.com
OPENAI_API_KEY=your-key-here # Optional fallback

# Server Configuration
PORT=3000
NODE_ENV=development
RATE_LIMIT_MAX_REQUESTS=20   # Requests per minute
```

### Running Locally

1. **Start the backend server**
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:3000

2. **Start the frontend dev server** (in a new terminal)
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:5173

3. **Open your browser**
Navigate to http://localhost:5173

4. **Enable Audio**
Click "Enable Audio" button (required by browser autoplay policies)

5. **Create a loop!**
Try saying:
- "Create a chill lo-fi beat"
- "Generate a funky disco groove at 120 BPM"
- "Make a dark techno loop"

## Usage Examples

### Creating a Loop
```
User: Create a chill lo-fi beat at 90 BPM
Assistant: Created a chill lo-fi beat with soft drums, warm bass, and jazzy chords at 90 BPM
```

### Refining a Loop
```
User: Make it faster
Assistant: Increased tempo to 120 BPM and adjusted patterns for higher energy

User: Add more complexity to the drums
Assistant: Enhanced drum pattern with additional hi-hat variations and syncopation
```

### Playback Control
- Click **Play** to start the loop
- Click **Pause** to temporarily stop
- Click **Stop** to reset playback
- Click track mute buttons to toggle individual tracks

## Architecture

### 4-Layer Architecture

```
┌─────────────────────────────────────────┐
│  UI Layer (React Components)            │
│  - ChatInterface, PlaybackControls      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Service Layer                           │
│  - ConversationManager                   │
│  - LoopStateManager                      │
│  - PatternGenerator                      │
│  - PlaybackManager                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Pattern Generation (Backend LLM API)   │
│  - ClaudeService / OpenAIService        │
│  - Pattern validation & safety          │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Audio Engine (Strudel)                 │
│  - Pattern evaluation                    │
│  - Web Audio API playback                │
└─────────────────────────────────────────┘
```

### State Management

**Global State (Zustand + Immer):**
- `loop`: Current loop with all tracks and metadata
- `conversationHistory`: Recent conversation turns
- `playbackState`: playing / paused / stopped
- `muteState`: Mute status for each track
- `isProcessing`: Loading indicator
- `error`: User-facing error display
- `lastWorkingLoop`: Snapshot for rollback on errors

### Data Flow

1. User sends message via ChatInterface
2. ConversationManager classifies intent (creation/refinement/question/control)
3. PatternGenerator calls backend LLM API
4. Backend (ClaudeService/OpenAIService) generates Strudel patterns
5. PatternValidator validates generated patterns
6. LoopStateManager updates global state
7. StrudelIntegration evaluates patterns
8. PlaybackManager controls audio playback
9. UI updates to show new conversation turn

## API Endpoints

### POST /api/llm/generate
Generate Strudel patterns from user description

**Request:**
```json
{
  "userMessage": "Create a funky disco beat",
  "intent": "creation",
  "currentLoop": null,
  "conversationContext": ""
}
```

**Response:**
```json
{
  "patterns": {
    "drums": "s(\"bd hh sd hh bd hh sd hh\").bank(\"RolandTR909\")",
    "bass": "note(\"c2 ~ f2 g2\").s(\"sawtooth\").lpf(800)",
    "chords": "note(\"<cmaj7 fmaj7>\").voicing().s(\"piano\")"
  },
  "metadata": {
    "tempo": 120,
    "style": "funky disco",
    "key": "C",
    "complexity": "medium"
  },
  "explanation": "Created a funky disco groove with classic 909 drums and synth bass",
  "affectedTracks": ["drums", "bass", "chords"]
}
```

### GET /api/health
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "llmProvider": "claude",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

## Testing

### Backend Tests
```bash
cd backend
npm test                    # Run all tests
npm run test:coverage       # With coverage report
```

### Frontend Tests
```bash
cd frontend
npm test                    # Unit tests
npm run test:coverage       # With coverage
npm run test:e2e           # Playwright E2E tests
```

### Test Coverage Goals
- Minimum 80% coverage across:
  - Line coverage
  - Branch coverage
  - Function coverage
  - Statement coverage

## Development

### Code Style
- ESLint for TypeScript linting
- Prettier for code formatting
- Strict TypeScript mode enabled
- No implicit any types

### Running Linters
```bash
npm run lint                # Check for issues
npm run format              # Auto-fix formatting
```

### Building for Production
```bash
# Backend
cd backend
npm run build               # Compiles to dist/

# Frontend
cd frontend
npm run build               # Builds to dist/
npm run preview             # Preview production build
```

## Deployment

### Local Ubuntu Server

1. **Setup scripts**
```bash
./scripts/setup-nginx.sh    # Configure Nginx reverse proxy
./scripts/setup-pm2.sh      # Setup PM2 process manager
```

2. **Deploy**
```bash
./scripts/deploy-local.sh   # Pull, build, and restart services
```

### CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci.yml`):
- ✅ Backend tests
- ✅ Frontend tests
- ✅ Build verification
- ✅ Security audit

## Configuration

### Constants (frontend/src/config/constants.ts)
```typescript
MAX_CONVERSATION_HISTORY = 20      // Max turns to retain
MAX_USER_MESSAGE_LENGTH = 1000    // Max input length
MAX_PATTERN_LENGTH = 2000          // Max pattern string
MAX_COMPLEXITY_SCORE = 80          // Max allowed complexity
MIN_TEMPO = 40                     // Minimum BPM
MAX_TEMPO = 200                    // Maximum BPM
DEBOUNCE_USER_INPUT = 500          // Input debounce delay
```

### LLM Configuration (frontend/src/config/llmConfig.ts)
```typescript
apiBaseUrl = '/api/llm'            // Backend proxy URL
timeout = 3000                     // 3 second timeout
maxRetries = 2                     // Max 2 retry attempts
temperature = 0.7                  // Balanced creativity
maxTokens = 2000                   // Response token limit
```

### Audio Configuration (frontend/src/config/audioConfig.ts)
```typescript
defaultTempo = 100                 // Default BPM
defaultSampleBanks = [             // Preloaded sample banks
  'RolandTR808',
  'RolandTR909',
  'piano'
]
maxPatternComplexity = 80          // Reject over this score
audioBufferSize = 256              // Low latency buffer
```

## Troubleshooting

### Audio Not Playing
- Ensure you clicked "Enable Audio" button
- Check browser console for errors
- Verify sample banks are loading (check Network tab)
- Try refreshing the page

### LLM Errors
- Verify API key is set in backend/.env
- Check backend logs for detailed errors
- Ensure rate limits aren't exceeded (20 req/min)
- Try the fallback LLM provider

### Pattern Validation Failures
- Pattern may be too complex (>80 complexity score)
- Pattern may contain unsafe code (eval, __proto__, etc.)
- Check for unbalanced brackets/parentheses/quotes

## Known Limitations

### Phase 0 Scope
- No user authentication
- No loop persistence (resets on refresh)
- No export functionality
- Limited to 3 tracks (drums, bass, chords)
- No real-time collaboration

### Technical Constraints
- Browser autoplay policies require user interaction
- Strudel pattern syntax must be valid JavaScript
- LLM response time varies (2-10 seconds typical)
- Rate limited to 20 requests per minute

## Future Roadmap

### Phase 1 (Planned)
- User authentication
- Loop save/load functionality
- Share loops with others
- Pattern visualization

### Phase 2 (Planned)
- More tracks (melody, percussion, effects)
- Advanced pattern editing
- Template library
- Export to WAV/MIDI

### Phase 3 (Planned)
- Real-time collaboration
- Community loop sharing
- Mobile app
- Advanced Strudel features

## License

This project is part of the Strudel Co-Composer Phase 0 prototype.

## Contributing

Phase 0 is currently in prototype stage. Contributions welcome after public release.

## Support

For issues or questions:
- Check the troubleshooting section above
- Review GitHub issues
- Check Strudel documentation: https://strudel.cc

## Acknowledgments

- **Strudel**: The amazing live coding pattern language
- **Anthropic Claude**: Primary LLM for pattern generation
- **OpenAI GPT-4**: Fallback LLM provider
- **React + Vite**: Modern frontend tooling
- **Zustand**: Elegant state management
- **Tailwind CSS**: Utility-first styling

---

Built with ❤️ for creative music making