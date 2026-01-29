/**
 * MusicGeneratorService.ts
 * Interfaces with MiniMax Music-2.5 API for performance-optimized music generation
 * Converts Performance Constitution into music generation requests
 */

import {
  PerformanceConstitution,
  RunnerProfile,
  MusicGenerationRequest,
  MusicGenerationResponse,
  CoachDecision
} from '../types';

// Genre presets optimized for running
const GENRE_PRESETS = {
  'high-impact-cinematic': {
    name: 'High-Impact Cinematic',
    description: 'Epic orchestral combined with driving electronic beats',
    instrumentation: ['orchestral strings', 'brass hits', 'electronic drums', 'synth bass'],
    emotionalProfile: 'triumphant and powerful'
  },
  'electronic-drive': {
    name: 'Electronic Drive',
    description: 'High-energy EDM with progressive builds',
    instrumentation: ['synth leads', '808 bass', 'hi-hats', 'risers'],
    emotionalProfile: 'energetic and relentless'
  },
  'motivational-rock': {
    name: 'Motivational Rock',
    description: 'Power rock with anthemic qualities',
    instrumentation: ['distorted guitars', 'driving drums', 'bass guitar', 'synth pads'],
    emotionalProfile: 'determined and fierce'
  },
  'ambient-endurance': {
    name: 'Ambient Endurance',
    description: 'Steady atmospheric beats for long-distance focus',
    instrumentation: ['ambient pads', 'minimal percussion', 'subtle bass', 'atmospheric textures'],
    emotionalProfile: 'focused and meditative'
  },
  'hip-hop-energy': {
    name: 'Hip-Hop Energy',
    description: 'Rhythmic hip-hop beats optimized for cadence matching',
    instrumentation: ['trap drums', '808 bass', 'hi-hats', 'vocal chops'],
    emotionalProfile: 'confident and powerful'
  }
};

type GenreKey = keyof typeof GENRE_PRESETS;

class MusicGeneratorService {
  private apiKey: string | null = null;
  private currentGeneration: MusicGenerationResponse | null = null;
  private generationHistory: MusicGenerationResponse[] = [];

  constructor() {
    this.apiKey = import.meta.env.VITE_MINIMAX_MUSIC_API_KEY || null;
  }

  /**
   * Creates a Performance Constitution from coach decision and profile
   */
  createConstitution(
    decision: CoachDecision,
    profile: RunnerProfile,
    genreKey: GenreKey = 'high-impact-cinematic'
  ): PerformanceConstitution {
    const genre = GENRE_PRESETS[genreKey];

    // Determine energy profile based on mode
    const energyProfile = decision.mode === 'ENDURANCE'
      ? 'steady'
      : 'building';

    // Determine emotional arc
    const emotionalArc = decision.mode === 'ENDURANCE'
      ? 'Maintain consistent energy and focus throughout'
      : 'Build from determined focus to triumphant peak over duration';

    return {
      BPM_START: decision.bpm_start,
      BPM_PEAK: decision.bpm_peak,
      GENRE: genre.name,
      ENERGY_PROFILE: energyProfile,
      DURATION_SECONDS: 240, // 4-minute tracks
      EMOTIONAL_ARC: emotionalArc,
      INSTRUMENTATION_HINTS: genre.instrumentation
    };
  }

  /**
   * Sends generation request to MiniMax Music-2.5 API
   * This is a stub that simulates the API interaction
   */
  async generateMusic(
    constitution: PerformanceConstitution,
    profile: RunnerProfile
  ): Promise<MusicGenerationResponse> {
    const sessionId = `stride-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Build the API request payload
    const request: MusicGenerationRequest = {
      constitution,
      runner_profile: profile,
      session_id: sessionId
    };

    console.log('🎵 Sending to MiniMax Music-2.5 API:', JSON.stringify(request, null, 2));

    // Simulate API call delay
    await this.simulateApiDelay();

    // Create simulated response
    const response: MusicGenerationResponse = {
      track_id: `track-${sessionId}`,
      status: 'ready',
      audio_url: `https://api.minimax.io/music/v1/tracks/${sessionId}/stream`,
      waveform_data: this.generateMockWaveform(constitution),
      generation_time_ms: Math.floor(Math.random() * 2000) + 3000
    };

    this.currentGeneration = response;
    this.generationHistory.push(response);

    return response;
  }

  /**
   * Build the prompt for MiniMax Music-2.5 API
   */
  buildMusicPrompt(constitution: PerformanceConstitution): string {
    const bpmInstruction = constitution.BPM_START === constitution.BPM_PEAK
      ? `Maintain a steady tempo of exactly ${constitution.BPM_START} BPM throughout the track.`
      : `Start at ${constitution.BPM_START} BPM and progressively increase to ${constitution.BPM_PEAK} BPM over the duration.`;

    return `
Generate a ${constitution.DURATION_SECONDS / 60}-minute running track.

TEMPO REQUIREMENTS (CRITICAL):
${bpmInstruction}
The beat must be absolutely consistent and precise for runner cadence synchronization.

GENRE: ${constitution.GENRE}

ENERGY PROFILE: ${constitution.ENERGY_PROFILE}
${constitution.ENERGY_PROFILE === 'building'
        ? 'Energy should build gradually, with intensity increasing alongside the BPM.'
        : 'Energy should remain consistent and sustainable throughout.'}

EMOTIONAL ARC: ${constitution.EMOTIONAL_ARC}

INSTRUMENTATION FOCUS:
${constitution.INSTRUMENTATION_HINTS.map(i => `- ${i}`).join('\n')}

TECHNICAL REQUIREMENTS:
- Clear, prominent kick drum on every beat for cadence entrainment
- Avoid sudden tempo changes or breaks
- Mix should prioritize rhythm clarity
- Low-end should be punchy but not overpowering
`.trim();
  }

  /**
   * Get available genre presets
   */
  getAvailableGenres(): { key: GenreKey; name: string; description: string }[] {
    return Object.entries(GENRE_PRESETS).map(([key, value]) => ({
      key: key as GenreKey,
      name: value.name,
      description: value.description
    }));
  }

  /**
   * Get current generation status
   */
  getCurrentGeneration(): MusicGenerationResponse | null {
    return this.currentGeneration;
  }

  /**
   * Get generation history
   */
  getHistory(): MusicGenerationResponse[] {
    return [...this.generationHistory];
  }

  /**
   * Calculate real-time BPM for the current track position
   */
  calculateTrackBPM(constitution: PerformanceConstitution, elapsedSeconds: number): number {
    if (constitution.BPM_START === constitution.BPM_PEAK) {
      return constitution.BPM_START;
    }

    const progress = Math.min(elapsedSeconds / constitution.DURATION_SECONDS, 1);
    const bpmRange = constitution.BPM_PEAK - constitution.BPM_START;

    return Math.round(constitution.BPM_START + (bpmRange * progress));
  }

  private async simulateApiDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 1500));
  }

  private generateMockWaveform(constitution: PerformanceConstitution): number[] {
    // Generate 100 data points representing waveform amplitude
    const points: number[] = [];
    const samples = 100;

    for (let i = 0; i < samples; i++) {
      const progress = i / samples;

      // Base amplitude
      let amplitude = 0.5;

      // Add energy profile modulation
      if (constitution.ENERGY_PROFILE === 'building') {
        amplitude = 0.3 + (0.5 * progress);
      }

      // Add some random variation
      amplitude += (Math.random() - 0.5) * 0.2;

      // Clamp between 0.1 and 1.0
      amplitude = Math.max(0.1, Math.min(1.0, amplitude));

      points.push(amplitude);
    }

    return points;
  }
}

// Export singleton instance
export const musicGenerator = new MusicGeneratorService();
export default MusicGeneratorService;
