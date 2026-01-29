// Runner Profile Types
export interface RunnerProfile {
  user: string;
  avg_cadence: number;       // Steps per minute
  max_hr: number;            // Maximum heart rate
  threshold_pace: string;    // Format: "M:SS/km"
  fitness_level?: 'beginner' | 'intermediate' | 'advanced' | 'elite';
  training_goal?: 'endurance' | 'speed' | 'recovery';
}

// Live Biometric Data
export interface LiveBiometrics {
  timestamp: number;
  cadence: number;           // Current steps per minute
  heart_rate: number;        // Current heart rate
  pace?: string;             // Current pace
  distance?: number;         // Distance covered in meters
}

// Historical Data Point for Charts
export interface DataPoint {
  time: number;              // Seconds since start
  cadence: number;           // SPM
  musicBpm: number;          // Generated music BPM
  heartRate: number;         // Current HR
  syncScore: number;         // How well cadence matches BPM (0-100)
}

// AI Performance Mode
export type PerformanceMode = 'ENDURANCE' | 'INTERVAL';

// AI Coach Decision
export interface CoachDecision {
  mode: PerformanceMode;
  reasoning: string;         // Detailed thinking process
  bpm_start: number;
  bpm_peak: number;
  progression_curve: 'linear' | 'exponential' | 'stepped';
  research_citation: string;
  confidence: number;        // 0-100
  timestamp: Date;
}

// Performance Constitution for Music Generation
export interface PerformanceConstitution {
  BPM_START: number;
  BPM_PEAK: number;
  GENRE: string;
  ENERGY_PROFILE: 'steady' | 'building' | 'peak_valley';
  DURATION_SECONDS: number;
  EMOTIONAL_ARC: string;
  INSTRUMENTATION_HINTS: string[];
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
    input_tokens: number;
    output_tokens: number;
  };
}

// Music Generation Request
export interface MusicGenerationRequest {
  constitution: PerformanceConstitution;
  runner_profile: RunnerProfile;
  session_id: string;
}

// Music Generation Response
export interface MusicGenerationResponse {
  track_id: string;
  status: 'generating' | 'ready' | 'failed';
  audio_url?: string;
  waveform_data?: number[];
  generation_time_ms?: number;
}

// Application State
export interface AppState {
  isRunning: boolean;
  currentMode: PerformanceMode | null;
  liveData: DataPoint[];
  currentBiometrics: LiveBiometrics | null;
  coachDecision: CoachDecision | null;
  runnerProfile: RunnerProfile | null;
  musicBpm: number;
  syncScore: number;
}
