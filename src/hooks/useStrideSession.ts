/**
 * useStrideSession.ts
 * Main orchestration hook for StrideSync 2.1 sessions
 * Coordinates Garmin data, AI analysis, and music generation
 */

import { useEffect, useCallback, useRef } from 'react';
import { useStrideSyncStore } from '../store/useStrideSyncStore';
import { garminService } from '../services/GarminMockService';
import { miniMaxCoach } from '../services/MiniMaxCoachService';
import { musicGenerator } from '../services/MusicGeneratorService';
import { DataPoint, LiveBiometrics } from '../types';

export function useStrideSession() {
  const {
    isRunning,
    elapsedSeconds,
    runnerProfile,
    coachDecision,
    currentBPM,
    liveData,
    startSession,
    stopSession,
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

  // Initialize with historical data
  useEffect(() => {
    const profile = garminService.getHistoricalData();
    setRunnerProfile(profile);
  }, [setRunnerProfile]);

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

    // Subscribe to live biometrics
    unsubscribeRef.current = garminService.getLiveStream(handleBiometricsUpdate);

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

  }, [startSession, reset, handleBiometricsUpdate, incrementElapsed, runAnalysis, updateBPMForTime]);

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

    garminService.reset();
  }, [stopSession]);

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
    handleStart,
    handleStop,
    runAnalysis
  };
}
