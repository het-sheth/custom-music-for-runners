/**
 * useStrideSyncStore.ts
 * Global state management for StrideSync 2.1
 * Uses Zustand for lightweight, hook-based state management
 */

import { create } from 'zustand';
import {
  RunnerProfile,
  LiveBiometrics,
  CoachDecision,
  DataPoint,
  PerformanceConstitution
} from '../types';
import { ParsedWorkout } from '../services/GarminFileService';

export type DataSourceType = 'mock' | 'file';

interface StrideSyncState {
  // Session state
  isRunning: boolean;
  sessionStartTime: number | null;
  elapsedSeconds: number;

  // Data source
  dataSource: DataSourceType;
  loadedWorkout: ParsedWorkout | null;
  playbackSpeed: number;

  // Runner data
  runnerProfile: RunnerProfile | null;
  currentBiometrics: LiveBiometrics | null;

  // AI Coach state
  coachDecision: CoachDecision | null;
  thinkingLog: string;
  isAnalyzing: boolean;

  // Music state
  currentBPM: number;
  constitution: PerformanceConstitution | null;
  isGeneratingMusic: boolean;
  selectedGenre: string;

  // Chart data
  liveData: DataPoint[];
  maxDataPoints: number;

  // Sync metrics
  syncScore: number;

  // Actions
  startSession: () => void;
  stopSession: () => void;
  setDataSource: (source: DataSourceType) => void;
  setLoadedWorkout: (workout: ParsedWorkout | null) => void;
  setPlaybackSpeed: (speed: number) => void;
  setRunnerProfile: (profile: RunnerProfile) => void;
  updateBiometrics: (biometrics: LiveBiometrics) => void;
  setCoachDecision: (decision: CoachDecision) => void;
  setThinkingLog: (log: string) => void;
  setIsAnalyzing: (analyzing: boolean) => void;
  updateCurrentBPM: (bpm: number) => void;
  setConstitution: (constitution: PerformanceConstitution) => void;
  setIsGeneratingMusic: (generating: boolean) => void;
  setSelectedGenre: (genre: string) => void;
  addDataPoint: (point: DataPoint) => void;
  updateSyncScore: (score: number) => void;
  incrementElapsed: () => void;
  reset: () => void;
}

const initialState = {
  isRunning: false,
  sessionStartTime: null,
  elapsedSeconds: 0,
  dataSource: 'mock' as DataSourceType,
  loadedWorkout: null as ParsedWorkout | null,
  playbackSpeed: 1,
  runnerProfile: null,
  currentBiometrics: null,
  coachDecision: null,
  thinkingLog: '',
  isAnalyzing: false,
  currentBPM: 0,
  constitution: null,
  isGeneratingMusic: false,
  selectedGenre: 'high-impact-cinematic',
  liveData: [] as DataPoint[],
  maxDataPoints: 120, // 2 minutes of data at 1 point per second
  syncScore: 0,
};

export const useStrideSyncStore = create<StrideSyncState>((set, get) => ({
  ...initialState,

  startSession: () => set({
    isRunning: true,
    sessionStartTime: Date.now(),
    elapsedSeconds: 0,
    liveData: []
  }),

  stopSession: () => set({
    isRunning: false
  }),

  setDataSource: (source) => set({ dataSource: source }),

  setLoadedWorkout: (workout) => set({ loadedWorkout: workout }),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  setRunnerProfile: (profile) => set({ runnerProfile: profile }),

  updateBiometrics: (biometrics) => set({ currentBiometrics: biometrics }),

  setCoachDecision: (decision) => set({ coachDecision: decision }),

  setThinkingLog: (log) => set({ thinkingLog: log }),

  setIsAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),

  updateCurrentBPM: (bpm) => set({ currentBPM: bpm }),

  setConstitution: (constitution) => set({ constitution: constitution }),

  setIsGeneratingMusic: (generating) => set({ isGeneratingMusic: generating }),

  setSelectedGenre: (genre) => set({ selectedGenre: genre }),

  addDataPoint: (point) => set((state) => {
    const newData = [...state.liveData, point];
    // Keep only the last maxDataPoints
    if (newData.length > state.maxDataPoints) {
      newData.shift();
    }
    return { liveData: newData };
  }),

  updateSyncScore: (score) => set({ syncScore: score }),

  incrementElapsed: () => set((state) => ({
    elapsedSeconds: state.elapsedSeconds + 1
  })),

  reset: () => set(initialState)
}));

// Selector hooks for optimized re-renders
export const useIsRunning = () => useStrideSyncStore((state) => state.isRunning);
export const useLiveData = () => useStrideSyncStore((state) => state.liveData);
export const useCurrentBiometrics = () => useStrideSyncStore((state) => state.currentBiometrics);
export const useCoachDecision = () => useStrideSyncStore((state) => state.coachDecision);
export const useThinkingLog = () => useStrideSyncStore((state) => state.thinkingLog);
export const useSyncScore = () => useStrideSyncStore((state) => state.syncScore);
export const useCurrentBPM = () => useStrideSyncStore((state) => state.currentBPM);
export const useDataSource = () => useStrideSyncStore((state) => state.dataSource);
export const useLoadedWorkout = () => useStrideSyncStore((state) => state.loadedWorkout);
export const usePlaybackSpeed = () => useStrideSyncStore((state) => state.playbackSpeed);
