import { z } from 'zod';
import { Track, TrackSchema } from './Track';
import { TrackName, Complexity } from './index';

/**
 * Loop metadata - musical properties
 */
export interface LoopMetadata {
  tempo: number;                    // BPM (40-200)
  key?: string;                     // e.g., "Am", "C#", "Bb"
  scale?: string;                   // "major", "minor", "dorian", etc.
  style: string;                    // "chill lo-fi", "techno", etc.
  complexity?: Complexity;          // "simple", "medium", "complex"
}

/**
 * Loop - represents the single musical loop in Phase 0
 */
export interface Loop {
  id: string;                               // UUID v4
  metadata: LoopMetadata;                   // Musical properties
  tracks: Record<TrackName, Track>;         // 3 fixed tracks
  createdAt: Date;                          // Creation timestamp
  lastModified: Date;                       // Last modification timestamp
}

// Zod validation schemas

export const LoopMetadataSchema = z.object({
  tempo: z.number().min(40).max(200),
  key: z.string().regex(/^[A-G][#b]?[m]?$/).optional(),
  scale: z.enum(['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'chromatic']).optional(),
  style: z.string().min(1).max(100),
  complexity: z.enum(['simple', 'medium', 'complex']).optional(),
});

export const LoopSchema = z.object({
  id: z.string().uuid(),
  metadata: LoopMetadataSchema,
  tracks: z.record(z.enum(['drums', 'bass', 'chords']), TrackSchema),
  createdAt: z.date(),
  lastModified: z.date(),
});
