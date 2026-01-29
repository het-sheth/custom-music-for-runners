/**
 * useStrideSyncStore.ts
 * Global state management using Zustand
 * Synchronizes real-time Cadence (SPM) and Music BPM
 */

import { create } from 'zustand';
import {
  RunnerProfile,
  LiveBiometrics,
  CoachDecision,
  CoachLogEntry,
  DataPoint,
  PerformanceConstitution,
} from '../types';

interface StrideSyncState {
  // Session state
  isRunning: boolean;
  sessionStartTime: number | null;
  elapsedSeconds: number;

  // Runner data
  runnerProfile: RunnerProfile | null;
  currentBiometrics: LiveBiometrics | null;

  // AI Coach state
  coachDecision: CoachDecision | null;
  coachLog: CoachLogEntry[];
  isAnalyzing: boolean;

  // Music state
  currentBPM: number;
  constitution: PerformanceConstitution | null;

  // Chart data
  chartData: DataPoint[];
  maxDataPoints: number;

  // Sync metrics
  syncScore: number;

  // Actions
  startSession: () => void;
  stopSession: () => void;
  setRunnerProfile: (profile: RunnerProfile) => void;
  updateBiometrics: (biometrics: LiveBiometrics) => void;
  setCoachDecision: (decision: CoachDecision) => void;
  setCoachLog: (log: CoachLogEntry[]) => void;
  setIsAnalyzing: (analyzing: boolean) => void;
  updateCurrentBPM: (bpm: number) => void;
  setConstitution: (constitution: PerformanceConstitution) => void;
  addDataPoint: (point: DataPoint) => void;
  updateSyncScore: (score: number) => void;
  incrementElapsed: () => void;
  reset: () => void;
}

const initialState = {
  isRunning: false,
  sessionStartTime: null,
  elapsedSeconds: 0,
  runnerProfile: null,
  currentBiometrics: null,
  coachDecision: null,
  coachLog: [] as CoachLogEntry[],
  isAnalyzing: false,
  currentBPM: 0,
  constitution: null,
  chartData: [] as DataPoint[],
  maxDataPoints: 60, // 1 minute of data
  syncScore: 0,
};

export const useStrideSyncStore = create<StrideSyncState>((set, get) => ({
  ...initialState,

  startSession: () => set({
    isRunning: true,
    sessionStartTime: Date.now(),
    elapsedSeconds: 0,
    chartData: [],
  }),

  stopSession: () => set({
    isRunning: false,
  }),

  setRunnerProfile: (profile) => set({ runnerProfile: profile }),

  updateBiometrics: (biometrics) => set({ currentBiometrics: biometrics }),

  setCoachDecision: (decision) => set({ coachDecision: decision }),

  setCoachLog: (log) => set({ coachLog: log }),

  setIsAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),

  updateCurrentBPM: (bpm) => set({ currentBPM: bpm }),

  setConstitution: (constitution) => set({ constitution }),

  addDataPoint: (point) => set((state) => {
    const newData = [...state.chartData, point];
    if (newData.length > state.maxDataPoints) {
      newData.shift();
    }
    return { chartData: newData };
  }),

  updateSyncScore: (score) => set({ syncScore: score }),

  incrementElapsed: () => set((state) => ({
    elapsedSeconds: state.elapsedSeconds + 1,
  })),

  reset: () => set(initialState),
}));

// Selector hooks for optimized re-renders
export const useIsRunning = () => useStrideSyncStore((s) => s.isRunning);
export const useElapsedSeconds = () => useStrideSyncStore((s) => s.elapsedSeconds);
export const useRunnerProfile = () => useStrideSyncStore((s) => s.runnerProfile);
export const useCurrentBiometrics = () => useStrideSyncStore((s) => s.currentBiometrics);
export const useCoachDecision = () => useStrideSyncStore((s) => s.coachDecision);
export const useCoachLog = () => useStrideSyncStore((s) => s.coachLog);
export const useCurrentBPM = () => useStrideSyncStore((s) => s.currentBPM);
export const useSyncScore = () => useStrideSyncStore((s) => s.syncScore);
export const useChartData = () => useStrideSyncStore((s) => s.chartData);

export default useStrideSyncStore;
