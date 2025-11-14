/**
 * Backend types
 */

export type TrackName = 'drums' | 'bass' | 'chords';
export type IntentType = 'creation' | 'refinement' | 'question' | 'control';
export type Complexity = 'low' | 'medium' | 'high';

export interface LoopMetadata {
  tempo: number;
  key?: string;
  scale?: string;
  style: string;
  complexity?: Complexity;
}

export interface Track {
  name: TrackName;
  pattern: string;
  muted: boolean;
  lastModified: Date;
}

export interface Loop {
  id: string;
  metadata: LoopMetadata;
  tracks: Record<TrackName, Track>;
  createdAt: Date;
  lastModified: Date;
}

export interface LLMRequest {
  userMessage: string;
  intent: IntentType;
  currentLoop: Loop | null;
  conversationContext: string;
}

export interface LLMResponse {
  patterns: Record<TrackName, string>;
  metadata: LoopMetadata;
  explanation: string;
  affectedTracks?: TrackName[];
}
