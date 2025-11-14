import { LLMProxyService } from './llmProxy';
import { LLMRequest, LLMResponse, TrackName } from '../types';

/**
 * ClaudeService
 *
 * Implements LLM pattern generation using Claude 3.5 Sonnet
 */
export class ClaudeService extends LLMProxyService {
  private apiKey: string;
  private apiUrl = 'https://api.anthropic.com/v1/messages';
  private model = 'claude-3-5-sonnet-20241022';

  constructor(apiKey: string) {
    super();
    if (!apiKey) {
      throw new Error('API key is required for ClaudeService');
    }
    this.apiKey = apiKey;
  }

  /**
   * Call Claude API to generate patterns
   */
  protected async callLLM(request: LLMRequest): Promise<LLMResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(request);

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 2000,
        temperature: 0.7,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      if (response.status === 429) {
        throw new Error('Claude API rate limit exceeded');
      }
      throw new Error(`Claude API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Parse Claude response
    const contentText = data.content[0]?.text;
    if (!contentText) {
      throw new Error('No content in Claude response');
    }

    // Parse JSON from response
    let parsedContent: LLMResponse;
    try {
      parsedContent = JSON.parse(contentText);
    } catch (error) {
      throw new Error(`Failed to parse Claude response as JSON: ${contentText}`);
    }

    return parsedContent;
  }

  /**
   * Build system prompt with Strudel documentation
   */
  buildSystemPrompt(): string {
    return `You are a Strudel pattern generation assistant for a music loop creator application.

# Your Task
Generate Strudel patterns for three tracks: drums, bass, and chords based on user descriptions.

# Strudel Pattern Language
Strudel is a JavaScript-based pattern language for live coding music. Key functions:

**For Drums (use s() for samples):**
- s("bd hh sd hh") - Basic drum pattern (bd=bass drum, sd=snare drum, hh=hi-hat, cp=clap)
- s("bd ~ sd ~") - Rests with ~
- s("bd*2 sd") - Repeat with *
- .bank("RolandTR808") or .bank("RolandTR909") - Choose drum kit
- .gain(0.8) - Volume (0-1)

**For Bass (use note() for pitched sounds):**
- note("c2 e2 g2") - Note sequence (c2 = C in octave 2)
- note("c2 ~ f2 g2") - With rests
- note("[c2 e2] f2") - Subdivision with brackets
- .s("sawtooth") or .s("sine") or .s("triangle") - Waveform
- .lpf(600) - Low-pass filter cutoff frequency

**For Chords (use note() with voicing):**
- note("am7") - Chord names (am7, cmaj7, dm7, etc.)
- note("<am7 fmaj7>") - Alternating chords with < >
- .voicing() - Automatic chord voicing
- .s("piano") or .s("gtr") - Instrument sound

**Common Methods:**
- .room(0.5) - Reverb (0-1)
- .delay(0.25) - Delay effect
- .fast(2) - Double speed
- .slow(2) - Half speed

# Response Format
Respond ONLY with valid JSON in this exact format:
{
  "patterns": {
    "drums": "<strudel pattern>",
    "bass": "<strudel pattern>",
    "chords": "<strudel pattern>"
  },
  "metadata": {
    "tempo": <number 40-200>,
    "style": "<style description>",
    "key": "<optional: key like Am, C#>",
    "scale": "<optional: major, minor, etc>",
    "complexity": "<low|medium|high>"
  },
  "explanation": "<brief explanation of what you created>",
  "affectedTracks": ["<array of track names changed, for refinement intents>"]
}

# Important Rules
1. Always return valid JSON only, no markdown formatting
2. Keep patterns under 2000 characters
3. Use appropriate functions: s() for drums, note() for bass/chords
4. Match the style requested by the user
5. For refinement intents, only modify requested tracks but include all three patterns
6. Ensure tempo is between 40-200 BPM
7. Test your patterns mentally - they should be valid Strudel syntax`;
  }

  /**
   * Build user prompt from request
   */
  buildUserPrompt(request: LLMRequest): string {
    let prompt = '';

    // Add conversation context if provided
    if (request.conversationContext && request.conversationContext.length > 0) {
      prompt += `Previous conversation:\n${request.conversationContext}\n\n`;
    }

    // Add current loop state for refinement
    if (request.currentLoop) {
      prompt += `Current loop state:\n`;
      prompt += `- Tempo: ${request.currentLoop.metadata.tempo} BPM\n`;
      prompt += `- Style: ${request.currentLoop.metadata.style}\n`;
      if (request.currentLoop.metadata.key) {
        prompt += `- Key: ${request.currentLoop.metadata.key}\n`;
      }
      prompt += `\nCurrent patterns:\n`;
      const tracks: TrackName[] = ['drums', 'bass', 'chords'];
      tracks.forEach((track) => {
        prompt += `- ${track}: ${request.currentLoop!.tracks[track].pattern}\n`;
      });
      prompt += '\n';
    }

    // Add intent
    prompt += `Intent: ${request.intent}\n`;

    // Add user message
    prompt += `User request: ${request.userMessage}\n`;

    return prompt;
  }
}
