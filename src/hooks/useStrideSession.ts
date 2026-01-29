/**
 * useStrideSession.ts
 * Main orchestration hook for StrideSync 2.1 sessions
 * Uses real Garmin CSV data for realistic simulation
 */

import { useEffect, useCallback, useRef } from 'react';
import { useStrideSyncStore } from '../store/useStrideSyncStore';
import { garminCSVService } from '../services/GarminCSVService';
import { miniMaxCoach } from '../services/MiniMaxCoachService';
import { musicGenerator } from '../services/MusicGeneratorService';
import { DataPoint, LiveBiometrics } from '../types';

// Import CSV data
import activitiesCSV from '../data/activities.csv?raw';

export function useStrideSession() {
  const {
    isRunning,
    elapsedSeconds,
    runnerProfile,
    coachDecision,
    currentBPM,
    liveData,
    dataSource,
    loadedWorkout,
    playbackSpeed,
    startSession,
    stopSession,
    setDataSource,
    setLoadedWorkout,
    setPlaybackSpeed,
    setRunnerProfile,
    updateBiometrics,
    setCoachDecision,
    setThinkingLog,
    setIsAnalyzing,
    updateCurrentBPM,
    setConstitution,
    setIsGeneratingMusic,
    addDataPoint,
    updateSyncScore,
    incrementElapsed,
    reset,
    selectedGenre
  } = useStrideSyncStore();

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const recentDataRef = useRef<{ cadence: number; hr: number }[]>([]);
  const analysisIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isInitializedRef = useRef(false);

  // Initialize with real Garmin CSV data
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    try {
      // Parse the CSV data
      const activities = garminCSVService.parseCSV(activitiesCSV);
      console.log(`✅ Loaded ${activities.length} activities from your Garmin data`);

      // Get stats and profile from real data
      const stats = garminCSVService.getStats();
      const profile = garminCSVService.getRunnerProfile();

      if (profile) {
        setRunnerProfile(profile);
        setDataSource('file'); // Mark as using real file data
        console.log('📊 Runner Profile:', profile);
        console.log('📈 Stats:', stats);
      }
    } catch (error) {
      console.error('Failed to load Garmin CSV:', error);
      // Fallback to default profile
      setRunnerProfile({
        user: 'Runner',
        avg_cadence: 170,
        max_hr: 200,
        threshold_pace: '6:00/km',
      });
    }
  }, [setRunnerProfile, setDataSource]);

  // Handle biometric updates
  const handleBiometricsUpdate = useCallback((biometrics: LiveBiometrics) => {
    updateBiometrics(biometrics);

    // Track recent data for AI analysis
    recentDataRef.current.push({
      cadence: biometrics.cadence,
      hr: biometrics.heart_rate
    });

    // Keep only last 30 data points (30 seconds of data)
    if (recentDataRef.current.length > 30) {
      recentDataRef.current.shift();
    }

    // Calculate sync score
    const store = useStrideSyncStore.getState();
    if (store.currentBPM > 0) {
      const diff = Math.abs(biometrics.cadence - store.currentBPM);
      const score = Math.max(0, 100 - (diff * 5));
      updateSyncScore(Math.round(score));
    }

    // Add data point for chart
    const dataPoint: DataPoint = {
      time: store.elapsedSeconds,
      cadence: biometrics.cadence,
      musicBpm: store.currentBPM,
      heartRate: biometrics.heart_rate,
      syncScore: store.syncScore
    };
    addDataPoint(dataPoint);

  }, [updateBiometrics, updateSyncScore, addDataPoint]);

  // Run AI analysis
  const runAnalysis = useCallback(async () => {
    const store = useStrideSyncStore.getState();
    if (!store.runnerProfile || !store.currentBiometrics) return;

    setIsAnalyzing(true);

    try {
      const decision = await miniMaxCoach.analyzeAndDecide(
        store.runnerProfile,
        store.currentBiometrics,
        recentDataRef.current
      );

      setCoachDecision(decision);
      setThinkingLog(miniMaxCoach.getFormattedThinking());

      // Generate music constitution
      const constitution = musicGenerator.createConstitution(
        decision,
        store.runnerProfile,
        store.selectedGenre as 'high-impact-cinematic'
      );
      setConstitution(constitution);

      // Update BPM
      const newBPM = miniMaxCoach.calculateCurrentBPM(decision, store.elapsedSeconds);
      updateCurrentBPM(newBPM);

      // Trigger music generation (stub)
      setIsGeneratingMusic(true);
      await musicGenerator.generateMusic(constitution, store.runnerProfile);
      setIsGeneratingMusic(false);

    } catch (error) {
      console.error('AI analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [setIsAnalyzing, setCoachDecision, setThinkingLog, setConstitution, updateCurrentBPM, setIsGeneratingMusic]);

  // Update BPM based on elapsed time and decision
  const updateBPMForTime = useCallback(() => {
    const store = useStrideSyncStore.getState();
    if (store.coachDecision) {
      const newBPM = miniMaxCoach.calculateCurrentBPM(store.coachDecision, store.elapsedSeconds);
      updateCurrentBPM(newBPM);
    }
  }, [updateCurrentBPM]);

  // Start session
  const handleStart = useCallback(() => {
    reset();
    startSession();
    recentDataRef.current = [];

    // Re-initialize profile from CSV data
    const profile = garminCSVService.getRunnerProfile();
    if (profile) {
      setRunnerProfile(profile);
    }

    // Start live stream based on real Garmin data patterns
    unsubscribeRef.current = garminCSVService.startLiveStream(handleBiometricsUpdate);

    // Start elapsed time counter
    elapsedIntervalRef.current = setInterval(() => {
      incrementElapsed();
      updateBPMForTime();
    }, 1000);

    // Run initial analysis after 5 seconds of data
    setTimeout(() => {
      runAnalysis();
    }, 5000);

    // Re-analyze every 30 seconds
    analysisIntervalRef.current = setInterval(() => {
      runAnalysis();
    }, 30000);

  }, [startSession, reset, handleBiometricsUpdate, incrementElapsed, runAnalysis, updateBPMForTime, setRunnerProfile]);

  // Stop session
  const handleStop = useCallback(() => {
    stopSession();

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }

    if (elapsedIntervalRef.current) {
      clearInterval(elapsedIntervalRef.current);
      elapsedIntervalRef.current = null;
    }

    garminCSVService.stopStream();
  }, [stopSession]);

  // Update playback speed
  const handleSetPlaybackSpeed = useCallback((speed: number) => {
    setPlaybackSpeed(speed);
  }, [setPlaybackSpeed]);

  // Handle workout file loaded (for FIT/TCX files)
  const handleWorkoutLoaded = useCallback(() => {
    // CSV data is already loaded, this is a placeholder
  }, []);

  // Switch to mock data
  const switchToMockData = useCallback(() => {
    setDataSource('mock');
  }, [setDataSource]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
      if (elapsedIntervalRef.current) {
        clearInterval(elapsedIntervalRef.current);
      }
    };
  }, []);

  return {
    isRunning,
    elapsedSeconds,
    runnerProfile,
    coachDecision,
    currentBPM,
    liveData,
    dataSource,
    loadedWorkout,
    playbackSpeed,
    handleStart,
    handleStop,
    runAnalysis,
    handleWorkoutLoaded,
    switchToMockData,
    setPlaybackSpeed: handleSetPlaybackSpeed,
    garminStats: garminCSVService.getStats(),
    garminActivities: garminCSVService.getActivities(),
  };
}
