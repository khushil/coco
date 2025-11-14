import { z } from 'zod';
import { TrackName } from './index';

/**
 * Track - represents one of the three fixed instrumental parts
 */
export interface Track {
  name: TrackName;                  // 'drums', 'bass', or 'chords'
  pattern: string;                  // Strudel pattern code (max 2000 chars)
  muted: boolean;                   // Mute state
  lastModified: Date;               // Last pattern update timestamp
}

// Zod validation schemas

export const TrackNameSchema = z.enum(['drums', 'bass', 'chords']);

export const TrackSchema = z.object({
  name: TrackNameSchema,
  pattern: z.string().min(1).max(2000),
  muted: z.boolean(),
  lastModified: z.date(),
});

// Default patterns for when no pattern is generated
export const DEFAULT_PATTERNS: Record<TrackName, string> = {
  drums: 's("bd ~ sd ~").bank("RolandTR808")',
  bass: 'note("c2 ~ f2 g2").s("sawtooth").lpf(600)',
  chords: 'note("<am7 fmaj7>").voicing().s("piano")',
};
