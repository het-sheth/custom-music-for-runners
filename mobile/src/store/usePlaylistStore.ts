import { create } from 'zustand';
import { Playlist, MusicPreferences } from '../types';
import { playlistService } from '../services/PlaylistService';
import { useAnalysisStore } from './useAnalysisStore';

interface PlaylistState {
  playlists: Playlist[];
  currentPlaylist: Playlist | null;
  isGenerating: boolean;
  generationStep: number; // 0-4: 0=not started, 1-4=steps
  error: string | null;

  generatePlaylist: (preferences: MusicPreferences) => Promise<void>;
  savePlaylist: (playlist: Playlist) => void;
  deletePlaylist: (playlistId: string) => void;
  setCurrentPlaylist: (playlist: Playlist | null) => void;
  setGenerationStep: (step: number) => void;
  clearError: () => void;
}

export const usePlaylistStore = create<PlaylistState>((set) => ({
  playlists: [],
  currentPlaylist: null,
  isGenerating: false,
  generationStep: 0,
  error: null,

  generatePlaylist: async (preferences: MusicPreferences) => {
    const analysis = useAnalysisStore.getState().analysis;
    if (!analysis) {
      set({ error: 'No running analysis available. Please import your activities first.' });
      return;
    }

    set({ isGenerating: true, generationStep: 0, error: null });
    try {
      const playlist = await playlistService.generatePlaylist(
        analysis,
        preferences,
        (step: number) => set({ generationStep: step })
      );
      set({
        currentPlaylist: playlist,
        isGenerating: false,
        generationStep: 0,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to generate playlist',
        isGenerating: false,
        generationStep: 0,
      });
    }
  },

  savePlaylist: (playlist: Playlist) => {
    set((state) => ({
      playlists: [playlist, ...state.playlists],
    }));
  },

  deletePlaylist: (playlistId: string) => {
    set((state) => ({
      playlists: state.playlists.filter((p) => p.id !== playlistId),
    }));
  },

  setCurrentPlaylist: (playlist: Playlist | null) => {
    set({ currentPlaylist: playlist });
  },

  setGenerationStep: (step: number) => {
    set({ generationStep: step });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export const usePlaylists = () => usePlaylistStore((state) => state.playlists);
export const useCurrentPlaylist = () => usePlaylistStore((state) => state.currentPlaylist);
export const useIsGenerating = () => usePlaylistStore((state) => state.isGenerating);
export const useGenerationStep = () => usePlaylistStore((state) => state.generationStep);
export const usePlaylistError = () => usePlaylistStore((state) => state.error);
