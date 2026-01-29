/**
 * StrideSync 2.1 - Type Definitions
 */

// Runner Profile
export interface RunnerProfile {
  user: string;
  avgCadence: number;      // Steps per minute
  maxHR: number;           // Maximum heart rate
  thresholdPace: string;   // Format: "M:SS/km"
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced' | 'elite';
}

// Live Biometric Data
export interface LiveBiometrics {
  timestamp: number;
  cadence: number;         // Current steps per minute
  heartRate: number;       // Current heart rate
  pace?: string;           // Current pace
  distance?: number;       // Distance in meters
}

// Data Point for Charts
export interface DataPoint {
  time: number;            // Seconds since start
  cadence: number;         // SPM
  musicBpm: number;        // Generated music BPM
  heartRate: number;       // Current HR
  syncScore: number;       // 0-100
}

// Performance Mode
export type PerformanceMode = 'ENDURANCE' | 'INTERVAL';

// Coach Decision
export interface CoachDecision {
  mode: PerformanceMode;
  reasoning: string;
  bpmStart: number;
  bpmPeak: number;
  progressionCurve: 'linear' | 'exponential' | 'stepped';
  researchCitation: string;
  confidence: number;      // 0-100
  timestamp: Date;
}

// Performance Constitution for Music
export interface PerformanceConstitution {
  bpmStart: number;
  bpmPeak: number;
  genre: string;
  energyProfile: 'steady' | 'building' | 'peak_valley';
  durationSeconds: number;
  emotionalArc: string;
  instrumentationHints: string[];
}

// MiniMax API Types
export interface MiniMaxThinkingBlock {
  type: 'thinking';
  content: string;
}

export interface MiniMaxTextBlock {
  type: 'text';
  content: string;
}

export type MiniMaxContentBlock = MiniMaxThinkingBlock | MiniMaxTextBlock;

export interface MiniMaxResponse {
  id: string;
  model: string;
  content: MiniMaxContentBlock[];
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

// Coach Log Entry
export interface CoachLogEntry {
  id: string;
  timestamp: Date;
  category: 'analysis' | 'research' | 'decision' | 'optimization';
  content: string;
}

// Session State
export interface SessionState {
  isRunning: boolean;
  elapsedSeconds: number;
  sessionStartTime: number | null;
}

// Sync Status
export type SyncStatus = 'perfect' | 'good' | 'adjusting' | 'outOfSync';

export function getSyncStatus(score: number): SyncStatus {
  if (score >= 90) return 'perfect';
  if (score >= 70) return 'good';
  if (score >= 50) return 'adjusting';
  return 'outOfSync';
}
