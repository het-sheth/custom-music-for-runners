import { RunnerAnalysis, MusicPreferences, Playlist, Track, Genre, Mood } from '../types';
import { runningAnalysisService } from './RunningAnalysisService';

// Static sample audio tracks (royalty-free music from Pixabay)
const SAMPLE_AUDIO_URLS = [
  'https://cdn.pixabay.com/audio/2024/11/29/audio_927fe803bd.mp3', // Electronic energetic
  'https://cdn.pixabay.com/audio/2024/09/03/audio_4ade60c75e.mp3', // Upbeat running
  'https://cdn.pixabay.com/audio/2024/08/08/audio_81b68f7e61.mp3', // Motivational
  'https://cdn.pixabay.com/audio/2024/10/08/audio_e76b555d11.mp3', // Electronic beat
  'https://cdn.pixabay.com/audio/2024/05/16/audio_166ce714e0.mp3', // Energetic pop
  'https://cdn.pixabay.com/audio/2024/06/12/audio_8a0c7eb26d.mp3', // Workout music
  'https://cdn.pixabay.com/audio/2024/03/14/audio_9c1a3e0d12.mp3', // Running beat
  'https://cdn.pixabay.com/audio/2024/07/22/audio_2b4f5c8e91.mp3', // High energy
  'https://cdn.pixabay.com/audio/2024/04/18/audio_7e9d3f2a46.mp3', // Electronic workout
  'https://cdn.pixabay.com/audio/2024/02/28/audio_5c8b1e4d72.mp3', // Motivational beat
];

type ProgressCallback = (step: number) => void;

/**
 * Service to generate running playlists based on analysis and preferences
 */
class PlaylistService {
  private readonly API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Generate a playlist based on runner analysis and preferences
   */
  async generatePlaylist(
    analysis: RunnerAnalysis,
    preferences: MusicPreferences,
    onProgress?: ProgressCallback
  ): Promise<Playlist> {
    // Step 1: Analyzing running data
    onProgress?.(1);
    await this.delay(800);

    const targetBPM = preferences.targetBPM ||
      runningAnalysisService.calculateOptimalBPM(preferences.targetPace, analysis);

    // Step 2: Matching BPM to pace
    onProgress?.(2);
    await this.delay(1000);

    const playlistId = `playlist-${Date.now()}`;
    const trackCount = Math.ceil(preferences.playlistDuration / 4); // ~4 min per track

    // Step 3: Selecting tracks
    onProgress?.(3);
    await this.delay(1200);

    // Generate tracks with varying BPM around target
    const tracks = this.generateTracks(
      trackCount,
      targetBPM,
      preferences.genres,
      preferences.mood,
      preferences.playlistDuration
    );

    // Step 4: Building playlist
    onProgress?.(4);
    await this.delay(800);

    const playlist: Playlist = {
      id: playlistId,
      name: this.generatePlaylistName(preferences),
      createdAt: new Date(),
      preferences,
      tracks,
      totalDuration: preferences.playlistDuration * 60,
      targetPace: preferences.targetPace,
      targetBPM,
      basedOnActivities: analysis.totalActivities,
    };

    return playlist;
  }

  /**
   * Generate track list with BPM progression
   */
  private generateTracks(
    count: number,
    targetBPM: number,
    genres: Genre[],
    mood: Mood,
    durationMinutes: number
  ): Track[] {
    const tracks: Track[] = [];
    const avgTrackDuration = (durationMinutes * 60) / count;

    for (let i = 0; i < count; i++) {
      // BPM progression: warmup -> target -> slight increase -> cooldown
      let bpm: number;
      const progress = i / count;

      if (progress < 0.15) {
        // Warmup: 90-95% of target
        bpm = Math.round(targetBPM * (0.9 + progress * 0.33));
      } else if (progress < 0.85) {
        // Main: 100-105% of target with slight variation
        bpm = Math.round(targetBPM * (1 + (Math.random() * 0.05)));
      } else {
        // Cooldown: gradual decrease
        bpm = Math.round(targetBPM * (1 - (progress - 0.85) * 0.5));
      }

      const genre = genres[i % genres.length];
      const trackDuration = avgTrackDuration + (Math.random() - 0.5) * 60; // +/- 30 sec variation

      tracks.push({
        id: `track-${i + 1}-${Date.now()}`,
        title: this.generateTrackTitle(genre, mood, i + 1),
        bpm,
        duration: Math.round(trackDuration),
        genre,
        mood,
        status: 'ready',
        audioUrl: SAMPLE_AUDIO_URLS[i % SAMPLE_AUDIO_URLS.length],
      });
    }

    return tracks;
  }

  /**
   * Generate a descriptive track title
   */
  private generateTrackTitle(genre: Genre, mood: Mood, index: number): string {
    const genreWords: Record<Genre, string[]> = {
      electronic: ['Pulse', 'Synth', 'Wave', 'Digital', 'Circuit'],
      rock: ['Thunder', 'Storm', 'Power', 'Drive', 'Edge'],
      'hip-hop': ['Flow', 'Beat', 'Rhythm', 'Groove', 'Motion'],
      pop: ['Energy', 'Rush', 'Spark', 'Glow', 'Rise'],
      ambient: ['Drift', 'Float', 'Calm', 'Breeze', 'Horizon'],
      classical: ['Tempo', 'Movement', 'Allegro', 'Forte', 'Vivace'],
      indie: ['Journey', 'Path', 'Trail', 'Stride', 'Wander'],
    };

    const moodWords: Record<Mood, string[]> = {
      energetic: ['Run', 'Sprint', 'Burst', 'Ignite'],
      motivational: ['Victory', 'Rise', 'Conquer', 'Triumph'],
      calm: ['Steady', 'Smooth', 'Easy', 'Flow'],
      intense: ['Push', 'Fire', 'Max', 'Peak'],
      uplifting: ['Soar', 'Lift', 'Elevate', 'Fly'],
    };

    const g = genreWords[genre][index % genreWords[genre].length];
    const m = moodWords[mood][index % moodWords[mood].length];

    return `${g} ${m}`;
  }

  /**
   * Generate playlist name based on preferences
   */
  private generatePlaylistName(preferences: MusicPreferences): string {
    const moodEmoji: Record<Mood, string> = {
      energetic: '⚡',
      motivational: '🏆',
      calm: '🌊',
      intense: '🔥',
      uplifting: '✨',
    };

    return `${moodEmoji[preferences.mood]} ${preferences.targetPace}/km ${preferences.mood} run`;
  }

  /**
   * Request AI music generation for a track (placeholder for MiniMax API)
   */
  async requestTrackGeneration(track: Track): Promise<Track> {
    // In production, this would call the MiniMax Music API
    // For now, we simulate the generation
    return {
      ...track,
      status: 'ready',
      audioUrl: `https://example.com/tracks/${track.id}.mp3`,
    };
  }
}

export const playlistService = new PlaylistService();
export default playlistService;
