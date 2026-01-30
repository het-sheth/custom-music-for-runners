// Activity from Garmin CSV
export interface Activity {
  id: string;
  type: 'Running' | 'Treadmill Running';
  date: Date;
  title: string;
  distance: number;       // km
  duration: number;       // seconds
  calories: number;
  avgHR: number;
  maxHR: number;
  avgCadence: number;
  maxCadence: number;
  avgPace: string;        // "MM:SS"
  bestPace: string;
  totalAscent: number;
  totalDescent: number;
  steps: number;
}

// Runner analysis computed from activities
export interface RunnerAnalysis {
  totalActivities: number;
  totalDistance: number;
  totalDuration: number;
  avgDistance: number;
  avgDuration: number;
  avgPaceSeconds: number;  // seconds per km
  avgPace: string;         // "MM:SS"
  avgCadence: number;
  avgHeartRate: number;
  maxHeartRate: number;
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced' | 'elite';
  preferredCadence: number;
  recentTrend: 'improving' | 'stable' | 'declining';
}

// Music preferences
export interface MusicPreferences {
  genres: Genre[];
  mood: Mood;
  targetPace: string;       // "MM:SS"
  targetBPM?: number;
  playlistDuration: number; // minutes
}

export type Genre =
  | 'electronic'
  | 'rock'
  | 'hip-hop'
  | 'pop'
  | 'ambient'
  | 'classical'
  | 'indie';

export type Mood =
  | 'energetic'
  | 'motivational'
  | 'calm'
  | 'intense'
  | 'uplifting';

// Generated playlist
export interface Playlist {
  id: string;
  name: string;
  createdAt: Date;
  preferences: MusicPreferences;
  tracks: Track[];
  totalDuration: number;    // seconds
  targetPace: string;
  targetBPM: number;
  basedOnActivities: number;
}

export interface Track {
  id: string;
  title: string;
  bpm: number;
  duration: number;         // seconds
  genre: Genre;
  mood: Mood;
  status: 'pending' | 'generating' | 'ready' | 'failed';
  audioUrl?: string;
}

// Onboarding state
export interface OnboardingState {
  hasCompletedOnboarding: boolean;
  hasImportedData: boolean;
  hasSetPreferences: boolean;
}

// App state
export interface AppState {
  isLoading: boolean;
  error: string | null;
}
