# Product Requirements Document – Phase 0 Prototype  
**Product Name (working):** Strudel Co‑Composer  
**Phase:** 0 – Conversational Loop Prototype  
**Owner:** Khushil Dep (khushil.dep@gmail.com) (Product/Technical Lead)  
**Version:** 0.3  

---

## 1. Overview

### 1.1 Vision

The Phase 0 Prototype for Strudel Co‑Composer is a **minimal but end‑to‑end** version of a conversational music collaborator. It allows a user to describe a musical idea in natural language, hear a generated loop, and refine that loop through conversation.

Phase 0 focuses on a **single looping idea** (one section) with a small set of tracks. It is intended to validate that:

- Conversational control over pattern‑based music feels natural and understandable.  
- Users can hear clear, meaningful changes as they refine the loop.  
- The combination of **chat + audible loop + visible patterns** is a viable mental model for future development.

### 1.2 Phase 0 Goals

Phase 0 aims to answer three core questions:

1. Can a user describe a musical vibe in natural language and receive a coherent, usable loop in response?  
2. Can the user iteratively refine that loop through short conversational instructions in a way that feels controllable and musically sensible?  
3. Does the “talk → hear → tweak → repeat” experience feel engaging enough to justify building a fuller product around it?

Phase 0 is **not** a full MVP; it is a narrow slice designed to de‑risk the core interaction model.

---

## 2. Scope

### 2.1 Functional Scope

Phase 0 covers a single, ephemeral **session** that implicitly represents one project with the following constraints:

- Exactly **one section**, referred to as the “Loop”.  
- A fixed set of up to **three tracks**:  
  - Drums  
  - Bass  
  - Chords (or a single harmonic/melodic layer)

Within this scope, the prototype must support:

- Conversational creation of an initial loop.  
- Conversational refinement of that loop.  
- Continuous playback of the loop.  
- Basic track muting.  
- Read‑only visibility of the patterns representing each track.  
- Manual copy‑out of patterns as text.

### 2.2 Out of Scope (Phase 0 Only)

The following are **explicitly out of scope** for Phase 0 and may be considered for later phases:

- Multiple sections (e.g., intro, verse, chorus, drop).  
- Arrangement timelines or song‑level structure.  
- Project save/load across sessions.  
- Named snapshots or detailed version history.  
- Multiple projects or project management features.  
- Formal export flows (custom file formats, bundled downloads, etc.).  
- Audio rendering/export to files.  
- Multiple alternative pattern suggestions and pattern browsers.  
- Explicit user control of internal “agents” or roles.

---

## 3. Target Users and Use Cases (Phase 0)

### 3.1 Provisional Target Users

Phase 0 is intended primarily for:

- **Curious music makers and hobbyists** who are comfortable with loop‑based music and are open to a conversational interface.  
- **Pattern‑based musicians** (e.g., those familiar with Strudel/Tidal‑style tools) who want to quickly test the feel of conversational generation and refinement.

This phase is not optimized for complete beginners to music or for professional production workflows; it is a **validation tool**.

### 3.2 Primary Phase 0 Use Cases

**UC‑P0‑1: Create a new loop via conversation**  
- User describes a short brief, e.g. “Make a chill lo‑fi loop at 80 BPM with dusty drums and a simple bass line.”  
- System responds with:  
  - A playable loop using the fixed set of tracks.  
  - A short explanation of what was created in musical terms.  

**UC‑P0‑2: Refine the loop with short commands**  
- Given an existing loop, the user issues short instructions, such as:  
  - “Make the drums less busy.”  
  - “Add a bit of swing to the rhythm.”  
  - “Simplify the bass line.”  
  - “Mute the chords for now.”  
- System updates the loop accordingly and explains each change briefly.

**UC‑P0‑3: Inspect and copy patterns**  
- User opens a simple pattern view and sees the current pattern associated with each track.  
- User can manually copy the pattern text for use elsewhere.

---

## 4. Functional Requirements

### 4.1 Session and Loop Model

**P0‑FR1: Single session, single project**  
- The prototype must maintain one in‑memory session representing a single, implicit project.  
- The session does not need to persist beyond the runtime of the prototype (no cross‑session persistence required).

**P0‑FR2: Single loop section**  
- The prototype must provide a single conceptual “Loop” section.  
- All musical material (drums, bass, chords) belongs to this loop; there are no other sections or arrangement features.

**P0‑FR3: Fixed track set**  
- The prototype must provide up to three named tracks: Drums, Bass, and Chords.  
- Tracks are always present; they may be silent if not in use.

---

### 4.2 Conversational Interaction

**P0‑FR4: Initial loop creation from natural language**  
- The user can describe a musical idea in free text at the start of the session.  
- The system must interpret the description and generate an initial loop that reflects:  
  - The requested tempo (if provided).  
  - The requested style or mood (e.g., lo‑fi, techno, chill).  
  - The requested instrumentation within the available tracks (e.g., drums + bass).

**P0‑FR5: Iterative refinement commands**  
- The user can issue short, targeted refinement commands referring to:  
  - Specific tracks, e.g. “make the drums less busy”, “mute the bass”.  
  - General attributes of the loop, e.g. “add more swing”, “simplify things overall”.  
- The system must:  
  - Interpret which track(s) and musical aspects are being referred to.  
  - Modify the existing loop rather than replace it entirely, except when a full replacement is clearly requested.  
  - Provide a brief natural language summary of each change.

**P0‑FR6: Basic clarification and explanation**  
- The user can ask simple questions such as:  
  - “What’s the tempo?”  
  - “What did you just change?”  
- The system must respond with clear, concise answers tied to the current loop state and recent actions.

---

### 4.3 Playback and Controls

**P0‑FR7: Loop playback**  
- The user must be able to:  
  - Start playback of the current loop.  
  - Pause/stop playback.  
- While playing, the loop repeats continuously until paused or stopped by the user.

**P0‑FR8: Track mute control**  
- The user must be able to:  
  - Mute each track individually.  
  - Unmute muted tracks.  
- Mute state must be visible in the interface so the user can easily see which tracks are currently sounding.

---

### 4.4 Pattern Visibility and Copy‑Out

**P0‑FR9: Read‑only pattern view**  
- The prototype must provide a simple view that shows the current pattern associated with each track.  
- Patterns must be clearly associated with their respective tracks (e.g., separate headings or labels).  
- The view is read‑only in Phase 0; patterns are edited indirectly via conversation.

**P0‑FR10: Manual copy of patterns**  
- Users must be able to manually select and copy pattern text from the pattern view.  
- No additional formatting or export wrapping is required; plain text visibility is sufficient.

---

### 4.5 Minimal Loop Metadata

**P0‑FR11: Display core loop information**  
- The prototype must display the following properties of the current loop:  
  - Tempo (e.g., 80 BPM).  
  - If available, a simplified description of the tonal center or scale (e.g., “A minor”).  
  - A short textual summary of the style or mood (e.g., “chill lo‑fi, 4‑bar loop”).

**P0‑FR12: Conversational updates to metadata (optional)**  
- Where reasonable, changes requested in conversation (e.g., “slow this down to around 90 BPM”) should be reflected in the displayed loop information.

---

### 4.6 Sound Palette and Sample Banks

**P0‑FR13: Baseline sound palette using Strudel defaults**  
- The prototype must provide a usable default sound palette based on Strudel’s built‑in sample map and standard sounds, so that users can immediately create loops without configuring external audio sources.  
- At minimum, common sample‑based drum and melodic sounds from Strudel’s defaults should be available (e.g., basic kits and simple synth tones).

**P0‑FR14: Inclusion of community sample/sound banks**  
- The prototype should expose a small curated subset of community sample and sound banks drawn from the **Samples and Sound Banks** section of the Awesome Strudel repository (see links in Section 9).  
- These banks should be available to the user through clearly labeled sound options (e.g., kit or bank names) without requiring them to know or manage raw URLs.  
- The goal is to give Phase 0 users access to a handful of distinct timbral “flavors” beyond the Strudel defaults, while keeping choices limited and approachable.

---

## 5. Non‑Functional Requirements (Phase 0)

### 5.1 Usability

- The interaction should be understandable to users without prior knowledge of Strudel or pattern‑based coding.  
- A new user should be able to obtain a recognizable, stylistically appropriate loop within a small number of conversational turns (e.g., three to five turns).  
- Refinement commands should result in changes that are clearly audible and directionally aligned with the request.

### 5.2 Performance

- Changes requested by the user should result in an updated loop within a timeframe that feels responsive in a musical context.  
- Playback should be stable and continuous when limited to the fixed set of tracks in Phase 0.

### 5.3 Reliability

- If the system cannot produce a requested change, it should communicate this clearly rather than failing silently.  
- If an attempted change would break the loop (e.g., inconsistent or unusable patterns), the system should preserve the last working version and inform the user.

### 5.4 Scope Management

- The prototype should remain intentionally minimal; additional features must be evaluated against the Phase 0 goals and only included if they directly improve the core “talk → hear → tweak → repeat” experience.

---

## 6. Success Criteria

### 6.1 Experience‑Level Success

Phase 0 is considered successful if, in informal testing with a small number of users:

- Users can go from an empty session to a coherent, stylistically plausible loop within a few conversational turns.  
- Users can make at least three sequential refinements (e.g., adjust drums, then bass, then chords) and clearly perceive each change as moving in the requested direction.  
- Users describe the interaction in terms such as “collaborative”, “playful”, or “musically useful”, rather than random or opaque.

### 6.2 Product‑Level Learnings

By the end of Phase 0, the team should have clear answers to the following:

- Does conversational control over a small pattern‑based loop feel natural and worth extending to more complex structures?  
- Are users comfortable with a hybrid view that combines chat, audio, and pattern text?  
- What are the most common types of refinement users ask for (e.g., density, complexity, feel), and do they justify more explicit controls in later phases?

If these questions are answered positively, Phase 0 serves as a foundation for a broader MVP, including multiple sections, persistence, richer export options, and more advanced agentic behaviors.

---

## 7. Success Boundaries and Out of Scope

The following remain out of scope for Phase 0:

- Multiple sections (intros, verses, drops, etc.).  
- Project save/load across sessions.  
- Named snapshots or full history browsing.  
- Multi‑user collaboration or sharing features.  
- Formal audio file export.  
- MIDI, OSC, or DAW integration.  
- Plugin hosting or external instrument routing.  
- Detailed mixing controls (levels, panning, effects).  
- Deep educational content or tutorials beyond brief explanations.

---

## 8. Multi‑Agent Behavior (User‑Visible Requirements)

**P0‑MR1: Coherent assistant behavior**  
- The assistant must maintain a consistent tone and personality across interactions.  
- Within a session, it should avoid contradicting itself (e.g., “simplify the bass” should not make it more complex on the next turn without explanation).

**P0‑MR2: Simple rationales**  
- For each non‑trivial change, the assistant should provide a short explanation in natural language:
  - “I added more off‑beat hi‑hat hits to make the groove feel busier.”  
  - “I removed some bass notes to keep the feel more relaxed.”

**P0‑MR3: Graceful handling of ambiguity**  
- When a user request is ambiguous (e.g., “make it less busy” without specifying track), the assistant should:
  - Ask a brief clarification question, or  
  - Make a reasonable assumption and state it explicitly.

---

## 9. External Documentation and References

The following resources are relevant for designing, testing, and evolving Strudel Co‑Composer. They are reference materials for the team and may inform help text and future UX decisions.

### 9.1 Core Strudel Documentation

- **Getting Started / Official Guide**  
  Overview of Strudel, its pattern language, and introductory examples.  
  <https://strudel.cc/learn/getting-started/>

- **Workshop “Getting Started” Tutorial**  
  Interactive workshop‑style tutorial introducing Strudel basics.  
  <https://strudel.cc/workshop/getting-started/>

- **Coding Syntax (Functions, Arguments, Chaining, Mini‑notation)**  
  Documentation of core code idioms, chaining, and pattern definitions.  
  <https://strudel.cc/learn/code/>

- **Sounds**  
  Describes how to trigger samples and built‑in synths with `s("...")`.  
  <https://strudel.cc/learn/sounds/>

- **Samples**  
  Explains sample usage and loading samples from URLs.  
  <https://strudel.cc/learn/samples/>

- **Strudel REPL Documentation / Technical Manual (Library + REPL)**  
  Details on the REPL as the main live‑coding environment and reference UI.  
  - REPL manual: <https://strudel.cc/technical-manual/repl/>  
  - Technical manual (GitHub wiki): <https://github.com/tidalcycles/strudel/wiki/Technical-Manual>  
  - Public REPL instance: <https://urswilke.github.io/strudel/>

### 9.2 Community Resources

- **Awesome Strudel – Curated Resources**  
  General Awesome Strudel repository (tracks, tutorials, repos, samples):  
  <https://github.com/terryds/awesome-strudel>

- **Samples and Sound Banks (for Phase 0 sound palette)**  
  Specific section listing community sample and sound bank repositories.  
  <https://github.com/terryds/awesome-strudel#samples-and-sound-banks>

These links provide the canonical reference points for Strudel semantics, sound handling, and sample sources that Phase 0 should be compatible with, and they define the universe from which the Phase 0 sound palette is curated.

---