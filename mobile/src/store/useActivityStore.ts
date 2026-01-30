import { create } from 'zustand';
import { Activity } from '../types';
import { csvImportService } from '../services/CSVImportService';

interface ActivityState {
  activities: Activity[];
  isLoading: boolean;
  error: string | null;

  // Actions
  importActivities: (csvContent: string) => void;
  clearActivities: () => void;
  getRecentActivities: (count: number) => Activity[];
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  activities: [],
  isLoading: false,
  error: null,

  importActivities: (csvContent: string) => {
    set({ isLoading: true, error: null });
    try {
      const activities = csvImportService.parseCSV(csvContent);
      set({ activities, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to import activities',
        isLoading: false,
      });
    }
  },

  clearActivities: () => {
    set({ activities: [], error: null });
  },

  getRecentActivities: (count: number) => {
    return get().activities.slice(0, count);
  },
}));

// Selector hooks
export const useActivities = () => useActivityStore((state) => state.activities);
export const useIsLoadingActivities = () => useActivityStore((state) => state.isLoading);
export const useActivityError = () => useActivityStore((state) => state.error);
