import { create } from 'zustand';
import { MusicPreferences, OnboardingState } from '../types';

interface PreferencesState {
  musicPreferences: MusicPreferences;
  onboarding: OnboardingState;

  setMusicPreferences: (prefs: Partial<MusicPreferences>) => void;
  resetMusicPreferences: () => void;
  completeOnboarding: () => void;
  completeDataImport: () => void;
  completePreferencesSetup: () => void;
  resetOnboarding: () => void;
}

const defaultMusicPreferences: MusicPreferences = {
  genres: ['electronic'],
  mood: 'energetic',
  targetPace: '6:00',
  playlistDuration: 30,
};

const defaultOnboarding: OnboardingState = {
  hasCompletedOnboarding: false,
  hasImportedData: false,
  hasSetPreferences: false,
};

export const usePreferencesStore = create<PreferencesState>((set) => ({
  musicPreferences: defaultMusicPreferences,
  onboarding: defaultOnboarding,

  setMusicPreferences: (prefs: Partial<MusicPreferences>) => {
    set((state) => ({
      musicPreferences: { ...state.musicPreferences, ...prefs },
    }));
  },

  resetMusicPreferences: () => {
    set({ musicPreferences: defaultMusicPreferences });
  },

  completeOnboarding: () => {
    set((state) => ({
      onboarding: { ...state.onboarding, hasCompletedOnboarding: true },
    }));
  },

  completeDataImport: () => {
    set((state) => ({
      onboarding: { ...state.onboarding, hasImportedData: true },
    }));
  },

  completePreferencesSetup: () => {
    set((state) => ({
      onboarding: { ...state.onboarding, hasSetPreferences: true },
    }));
  },

  resetOnboarding: () => {
    set({ onboarding: defaultOnboarding });
  },
}));

export const useMusicPreferences = () =>
  usePreferencesStore((state) => state.musicPreferences);
export const useOnboarding = () =>
  usePreferencesStore((state) => state.onboarding);
