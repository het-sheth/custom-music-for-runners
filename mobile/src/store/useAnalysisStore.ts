import { create } from 'zustand';
import { RunnerAnalysis } from '../types';
import { runningAnalysisService } from '../services/RunningAnalysisService';
import { useActivityStore } from './useActivityStore';

interface AnalysisState {
  analysis: RunnerAnalysis | null;
  isAnalyzing: boolean;

  // Actions
  analyzeActivities: () => void;
  clearAnalysis: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  analysis: null,
  isAnalyzing: false,

  analyzeActivities: () => {
    set({ isAnalyzing: true });
    const activities = useActivityStore.getState().activities;
    const analysis = runningAnalysisService.analyzeActivities(activities);
    set({ analysis, isAnalyzing: false });
  },

  clearAnalysis: () => {
    set({ analysis: null });
  },
}));

// Selector hooks
export const useAnalysis = () => useAnalysisStore((state) => state.analysis);
export const useIsAnalyzing = () => useAnalysisStore((state) => state.isAnalyzing);
