import { z } from 'zod';
import { IntentType, TrackName } from './index';

/**
 * ConversationTurn - represents one exchange in user-assistant dialogue
 */
export interface ConversationTurn {
  id: string;                       // UUID v4
  userMessage: string;              // User input text (max 1000 chars)
  assistantResponse: string;        // Assistant response text (max 5000 chars)
  timestamp: Date;                  // Turn timestamp
  intent: IntentType;               // Classified intent
  affectedTracks: TrackName[];      // Tracks modified in this turn
  success: boolean;                 // Whether turn succeeded
  error?: Error;                    // Error if turn failed
}

// Zod validation schemas

const IntentTypeSchema = z.enum(['creation', 'refinement', 'question', 'control']);

const TrackNameSchema = z.enum(['drums', 'bass', 'chords']);

export const ConversationTurnSchema = z.object({
  id: z.string().uuid(),
  userMessage: z.string().min(1).max(1000),
  assistantResponse: z.string().min(1).max(5000),
  timestamp: z.date(),
  intent: IntentTypeSchema,
  affectedTracks: z.array(TrackNameSchema),
  success: z.boolean(),
  error: z.instanceof(Error).optional(),
});
