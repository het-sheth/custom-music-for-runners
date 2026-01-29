/**
 * useGarminData.ts
 * Hook to load and manage Garmin CSV data
 */

import { useEffect, useState } from 'react';
import { garminCSVService, GarminActivity, RunnerStats } from '../services/GarminCSVService';
import { RunnerProfile } from '../types';

// Import the CSV file as a raw string
import activitiesCSV from '../data/activities.csv?raw';

interface UseGarminDataReturn {
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  activities: GarminActivity[];
  stats: RunnerStats | null;
  profile: RunnerProfile | null;
  reload: () => void;
}

export function useGarminData(): UseGarminDataReturn {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activities, setActivities] = useState<GarminActivity[]>([]);
  const [stats, setStats] = useState<RunnerStats | null>(null);
  const [profile, setProfile] = useState<RunnerProfile | null>(null);

  const loadData = () => {
    setIsLoading(true);
    setError(null);

    try {
      // Parse the CSV data
      const parsed = garminCSVService.parseCSV(activitiesCSV);
      setActivities(parsed);
      setStats(garminCSVService.getStats());
      setProfile(garminCSVService.getRunnerProfile());
      setIsLoaded(true);

      console.log(`✅ Loaded ${parsed.length} activities from Garmin CSV`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Garmin data');
      console.error('Failed to load Garmin CSV:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    isLoaded,
    isLoading,
    error,
    activities,
    stats,
    profile,
    reload: loadData,
  };
}

export default useGarminData;
