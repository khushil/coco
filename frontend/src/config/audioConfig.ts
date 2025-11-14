/**
 * Audio configuration for Strudel integration
 */

export interface AudioConfig {
  defaultTempo: number;              // Default BPM
  defaultSampleBanks: string[];      // Sample banks to load
  maxPatternComplexity: number;      // Max complexity score (0-100)
  audioBufferSize: number;           // Web Audio buffer size
}

export const audioConfig: AudioConfig = {
  defaultTempo: 100,                 // 100 BPM default
  defaultSampleBanks: [
    'RolandTR808',                   // Classic drum machine
    'RolandTR909',                   // Techno drums
    'piano',                         // Piano samples
  ],
  maxPatternComplexity: 80,          // Reject patterns over this score
  audioBufferSize: 256,              // Low latency buffer
};

/**
 * Strudel sample bank configuration
 * These will be loaded from CDN or local public/ directory
 */
export const SAMPLE_BANKS = audioConfig.defaultSampleBanks;
