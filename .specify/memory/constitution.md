# Strudel Co-Composer Constitution

## Core Principles

### I. Code Quality Standards

**Clarity Over Cleverness**
- Code must be readable and self-documenting; complex logic requires inline comments explaining the "why"
- Variable and function names must be descriptive and domain-appropriate (e.g., `parsePatternSyntax`, not `pps`)
- No magic numbers or strings; all constants must be named and documented
- Functions should do one thing well; maximum 50 lines per function unless exceptional justification provided
- Cyclomatic complexity must not exceed 10 without explicit architectural review

**Type Safety & Validation**
- TypeScript strict mode required for all code; no `any` types without documented justification
- All external inputs (user messages, API responses, pattern strings) must be validated at boundaries
- Pattern validation must catch syntax errors before attempting Strudel evaluation
- Use discriminated unions for state management; avoid string-based type discrimination

**Error Handling**
- All errors must be caught, logged with context, and surfaced gracefully to users
- Network calls, LLM API calls, and Strudel evaluation must have timeout and retry logic
- User-facing error messages must be actionable (e.g., "The drum pattern has invalid syntax at position 12" not "Parse error")
- System should never crash; always preserve last working loop state on failure

### II. Testing Standards (NON-NEGOTIABLE)

**Test-First Development**
- TDD mandatory: Write tests → Get approval → Watch tests fail → Then implement
- Minimum 80% code coverage for all business logic; 100% for pattern parsing and loop state management
- Each PR must include tests demonstrating the feature works and doesn't break existing behavior

**Test Pyramid Structure**
1. **Unit Tests (60%)**: Individual functions, pattern parsers, state mutations
2. **Integration Tests (30%)**: LLM → pattern generation → Strudel evaluation chain, loop modification flows
3. **End-to-End Tests (10%)**: Full conversational flows from user input to playback

**Critical Test Coverage**
- Pattern generation from natural language (all supported musical concepts: tempo, style, density, swing, etc.)
- Pattern modification (additive changes, subtractive changes, attribute changes)
- Loop state transitions (creation, refinement, mute/unmute, rollback on error)
- LLM response parsing and validation
- Strudel pattern syntax validation and evaluation
- Boundary conditions: empty patterns, maximum complexity patterns, invalid requests

**Performance Tests**
- Response time tests: User message → updated loop must complete within 5 seconds for 95th percentile
- Playback stability tests: 10-minute continuous playback without glitches or memory leaks
- Pattern complexity limits: Verify graceful handling of overly complex pattern requests

### III. User Experience Consistency

**Conversational Tone & Behavior**
- Assistant personality: Collaborative music partner, encouraging but honest about limitations
- Consistent terminology: "loop" not "section", "track" not "instrument", "pattern" not "code"
- Always acknowledge user requests explicitly before making changes
- Provide clear rationales for all changes (e.g., "I added syncopation to the hi-hats for more groove")
- When requests are ambiguous, ask clarifying questions rather than guessing

**Response Format Standards**
- Every pattern change must include: (1) brief description of what changed, (2) musical rationale, (3) updated loop state
- Metadata updates (tempo, key, mood) must be confirmed in assistant response
- Use musical terminology appropriate to the user's level (inferred from conversation)
- Errors must be explained in friendly, educational terms with suggestions for fixes

**Interaction Guarantees**
- First loop creation must succeed within 3 conversational turns or provide clear explanation
- Refinement requests must produce audible, directional changes aligned with user intent
- Mute/unmute must take effect immediately (within 1 playback cycle)
- Pattern view must always reflect current playback state exactly
- No silent failures: every action gets explicit confirmation or error explanation

**Accessibility**
- All UI controls must be keyboard-accessible
- Pattern text must be screen-reader friendly with ARIA labels
- Visual feedback for playback state, mute state, and loading states
- Support for reduced motion preferences (smooth scrolling, transitions)

### IV. Performance Requirements

**Response Time Targets**
- LLM API call: 3 seconds max (95th percentile)
- Pattern generation: 2 seconds max including validation
- Loop state update: 100ms max for applying changes
- Playback start/stop: 50ms max latency
- Full conversational turn (user input → updated playback): 5 seconds max (95th percentile)

**Resource Constraints**
- Memory: Maximum 200MB heap for core application logic (excluding audio buffers)
- CPU: Pattern evaluation must not block UI thread; use Web Workers if needed
- Network: LLM API calls must be debounced if user sends rapid messages
- Storage: In-memory state only for Phase 0; must support serialization for future persistence

**Scalability Considerations**
- Pattern generation must scale linearly with track count (prepare for 8+ tracks in future phases)
- Loop state mutations must be O(1) or O(log n) time complexity
- Pattern evaluation caching where appropriate (repeated patterns, unchanged tracks)

**Audio Performance**
- Continuous playback without dropouts for 3-track loops on mid-range hardware
- Latency from pattern change to audible update: within 1 loop cycle
- Support browser audio contexts with graceful degradation if APIs unavailable

### V. Architectural Principles

**Separation of Concerns**
- Clear boundaries: Conversational layer → Pattern generation layer → Strudel evaluation layer → Playback layer
- Each layer has well-defined contracts and can be tested independently
- State management centralized; single source of truth for loop state

**Modularity & Extensibility**
- Pattern generation logic must be pluggable (prepare for multiple LLM backends)
- Sound palette must be extensible (default Strudel sounds + community banks)
- Track types must be configurable (currently 3 fixed, but architecture supports more)

**Data Flow**
- Unidirectional data flow: User input → LLM → Pattern → State update → UI update
- No circular dependencies between modules
- Immutable state updates; all mutations create new state objects

**Dependency Management**
- Minimize external dependencies; prefer standard library and Strudel core
- All dependencies must be actively maintained and have clear licenses
- Pin exact versions; test upgrades in isolation before merging

### VI. Version Control Standards (Git/GitHub)

**Branch Strategy (Gitflow)**
- `main` branch is production-ready code; always deployable, protected from direct commits
- `develop` branch is integration branch for ongoing work; all feature branches merge here first
- Feature branches: `feature/<issue-number>-<short-description>` (e.g., `feature/42-drum-pattern-refinement`)
- Bugfix branches: `bugfix/<issue-number>-<short-description>` (e.g., `bugfix/89-audio-context-error`)
- Hotfix branches: `hotfix/<version>-<description>` for critical production fixes (e.g., `hotfix/1.0.1-api-timeout`)
- Release branches: `release/<version>` for preparing releases (e.g., `release/1.0.0`)

**Branch Protection**
- `main` and `develop` branches require pull request reviews (minimum 1 approval)
- No force pushes to `main` or `develop`
- Status checks must pass before merge (tests, linting, build)
- Linear history enforced on `main` (squash or rebase merge only)

**Commit Standards**
- Conventional Commits format required: `<type>(<scope>): <subject>`
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`
- Examples:
  - `feat(pattern-gen): add swing parameter to drum patterns`
  - `fix(playback): resolve audio context suspended state on Safari`
  - `test(loop-state): add edge cases for mute state transitions`
- Commit messages must be clear and descriptive; explain "why" not just "what"
- Maximum 72 characters for subject line; detailed explanation in body if needed
- Reference issue numbers in commit body (e.g., "Closes #42" or "Refs #89")

**Pull Request Workflow**
- Create feature branch from `develop`: `git checkout -b feature/42-description develop`
- Make commits following TDD: write tests first, then implementation
- Push to remote and open PR against `develop` branch
- PR title follows commit convention: `feat(scope): description`
- PR description must include:
  - Summary of changes
  - Links to related issues
  - Testing performed (manual + automated)
  - Screenshots/videos for UI changes
  - Breaking changes highlighted
- Request review from at least 1 team member
- Address review feedback; push additional commits or amend as appropriate
- Squash merge to `develop` once approved and CI passes
- Delete feature branch after merge

**Merge Strategy**
- Feature → `develop`: Squash merge (clean history, one commit per feature)
- `develop` → `main`: Merge commit (preserves release history)
- Hotfix → `main`: Merge commit, then backport to `develop`
- Never merge `main` into feature branches; rebase instead

**Release Process**
1. Create release branch from `develop`: `git checkout -b release/1.0.0 develop`
2. Update version numbers, changelog, documentation
3. Perform release testing; apply bugfixes to release branch
4. Merge release branch to `main`: `git checkout main && git merge --no-ff release/1.0.0`
5. Tag release: `git tag -a v1.0.0 -m "Release version 1.0.0"`
6. Merge release branch back to `develop`: `git checkout develop && git merge --no-ff release/1.0.0`
7. Delete release branch
8. Push tags: `git push origin --tags`

**Hotfix Process**
1. Create hotfix branch from `main`: `git checkout -b hotfix/1.0.1-critical-fix main`
2. Apply fix and update version number
3. Merge to `main`: `git checkout main && git merge --no-ff hotfix/1.0.1-critical-fix`
4. Tag: `git tag -a v1.0.1 -m "Hotfix: critical bug fix"`
5. Merge to `develop`: `git checkout develop && git merge --no-ff hotfix/1.0.1-critical-fix`
6. Delete hotfix branch

**Versioning (Semantic Versioning)**
- Format: MAJOR.MINOR.PATCH (e.g., 1.2.3)
- MAJOR: Breaking changes or major feature releases (Phase 0 → Phase 1)
- MINOR: New features, backward-compatible changes
- PATCH: Bug fixes, no new features
- Pre-release: `1.0.0-alpha.1`, `1.0.0-beta.2`, `1.0.0-rc.1`
- Phase 0 starts at `0.1.0` (major version 0 indicates pre-release/prototype)

**Commit Hygiene**
- Commit frequently with logical, atomic changes (one concern per commit)
- Never commit broken code to `develop` or `main`
- Never commit secrets, API keys, or sensitive data (use `.gitignore` and environment variables)
- Run tests before committing; use pre-commit hooks to enforce (tests, linting, formatting)
- Keep commits focused; split large changes into multiple PRs if needed

**Code Review Standards**
- Reviews must be timely (within 24 hours for non-urgent, 2 hours for urgent)
- Reviewers check for constitution compliance, test coverage, code quality, security
- Use GitHub review features: approve, request changes, or comment
- Be constructive and specific in feedback; suggest alternatives when requesting changes
- Author must address all feedback or explain why not before merge

**Issue Tracking**
- All work must be tied to a GitHub issue (feature request, bug report, or task)
- Issues must have clear title, description, acceptance criteria
- Use labels for categorization: `feature`, `bug`, `enhancement`, `documentation`, `question`, `priority:high`
- Assign issues to milestones (e.g., `Phase 0 Release`, `v1.0.0`)
- Close issues via commit messages (`Closes #42`) or PR descriptions

**Git Hygiene**
- Keep `.gitignore` up-to-date; never commit build artifacts, node_modules, IDE configs
- Use `.gitattributes` for consistent line endings (LF for code, CRLF only where required)
- Keep repository clean; remove merged branches regularly
- Avoid large binary files; use Git LFS if necessary
- Write meaningful commit messages; assume future maintainers won't have context

## Quality Gates

### Pre-Commit Requirements
- All tests pass locally
- No linting errors (ESLint + TypeScript strict)
- Code formatted with Prettier
- No console.log statements (use structured logging)

### Pull Request Requirements
- Descriptive title and summary of changes
- Tests demonstrating feature works and doesn't break existing behavior
- Coverage report shows no decrease in overall coverage
- Manual testing checklist completed for UI changes
- Performance impact assessed (response times, memory usage)

### Code Review Checklist
- Does this follow TDD process (tests written first)?
- Are edge cases and error conditions handled?
- Is the code readable without excessive comments?
- Are there any performance concerns (O(n²) algorithms, blocking operations)?
- Does this introduce security vulnerabilities (input validation, XSS, injection)?
- Is the user experience consistent with existing patterns?
- Are error messages actionable and user-friendly?

### Release Criteria (Phase 0)
- All three primary use cases (UC-P0-1, UC-P0-2, UC-P0-3) demonstrable end-to-end
- 95th percentile response time under 5 seconds
- Zero crashes in 30-minute test sessions
- Manual testing with 3+ users confirms conversational flow feels natural
- Pattern view accurately reflects all playback state changes

## Security & Privacy

**Input Validation**
- All user text inputs sanitized to prevent XSS
- Pattern strings validated against allowlist of Strudel syntax before evaluation
- LLM responses validated against expected schema before applying

**Data Privacy**
- No user data stored beyond session lifetime in Phase 0
- No telemetry or analytics without explicit user consent
- LLM API calls must not include identifying information

**Dependency Security**
- Regular audits of npm dependencies for known vulnerabilities
- Automated security scanning in CI pipeline
- Rapid response process for critical security patches

## Observability & Debugging

**Logging Standards**
- Structured logging (JSON format) with levels: DEBUG, INFO, WARN, ERROR
- Key events logged: user messages, LLM requests/responses, pattern generation, state mutations, errors
- Include context in logs: session ID, timestamp, operation name, relevant data
- Log retention: 7 days for INFO+, 24 hours for DEBUG

**Monitoring**
- Track response time metrics for all async operations
- Monitor LLM API success/failure rates
- Alert on error rate spikes (>5% of requests)
- Dashboard for key metrics: average response time, successful loop creations, refinement success rate

**Debugging Tools**
- Development mode exposes full pattern generation chain
- State inspector showing full loop state at any point
- Replay functionality for reproducing issues from logs
- Clear error stack traces with source maps

## Governance

**Constitutional Authority**
- This constitution supersedes all other development practices and conventions
- All code reviews must verify compliance with these principles
- Non-compliance must be explicitly justified and documented

**Amendment Process**
- Amendments require: (1) written proposal, (2) team review, (3) approval from product/technical lead
- Breaking changes require migration plan for existing code
- Constitution version incremented with each amendment

**Exception Handling**
- Exceptions to principles require documented justification in PR description
- Temporary exceptions must include timeline for remediation
- Technical debt from exceptions tracked in project backlog

**Continuous Improvement**
- Review this constitution after each phase milestone
- Incorporate learnings from user testing and production issues
- Balance pragmatism with idealism; adjust targets based on real-world constraints

**Version**: 1.1.0 | **Ratified**: 2025-11-14 | **Last Amended**: 2025-11-14
