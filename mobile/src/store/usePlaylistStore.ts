import { create } from 'zustand';
import { Playlist, MusicPreferences } from '../types';
import { playlistService } from '../services/PlaylistService';
import { useAnalysisStore } from './useAnalysisStore';

interface PlaylistState {
  playlists: Playlist[];
  currentPlaylist: Playlist | null;
  isGenerating: boolean;
  error: string | null;

  // Actions
  generatePlaylist: (preferences: MusicPreferences) => Promise<void>;
  savePlaylist: (playlist: Playlist) => void;
  deletePlaylist: (playlistId: string) => void;
  setCurrentPlaylist: (playlist: Playlist | null) => void;
  clearError: () => void;
}

export const usePlaylistStore = create<PlaylistState>((set, get) => ({
  playlists: [],
  currentPlaylist: null,
  isGenerating: false,
  error: null,

  generatePlaylist: async (preferences: MusicPreferences) => {
    const analysis = useAnalysisStore.getState().analysis;
    if (!analysis) {
      set({ error: 'No running analysis available. Please import your activities first.' });
      return;
    }

    set({ isGenerating: true, error: null });
    try {
      const playlist = await playlistService.generatePlaylist(analysis, preferences);
      set({
        currentPlaylist: playlist,
        isGenerating: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to generate playlist',
        isGenerating: false,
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

  clearError: () => {
    set({ error: null });
  },
}));

// Selector hooks
export const usePlaylists = () => usePlaylistStore((state) => state.playlists);
export const useCurrentPlaylist = () => usePlaylistStore((state) => state.currentPlaylist);
export const useIsGenerating = () => usePlaylistStore((state) => state.isGenerating);
export const usePlaylistError = () => usePlaylistStore((state) => state.error);
