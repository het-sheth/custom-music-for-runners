/**
 * useStrideSession.ts
 * Main orchestration hook for StrideSync sessions
 * Coordinates Garmin data, AI analysis, and state updates
 */

import { useEffect, useCallback, useRef } from 'react';
import { useStrideSyncStore } from '../store/useStrideSyncStore';
import { garminService } from '../services/GarminMockService';
import { miniMaxService } from '../services/MiniMaxService';
import { DataPoint, LiveBiometrics } from '../types';

export function useStrideSession() {
  const {
    isRunning,
    elapsedSeconds,
    runnerProfile,
    coachDecision,
    currentBPM,
    chartData,
    startSession,
    stopSession,
    setRunnerProfile,
    updateBiometrics,
    setCoachDecision,
    setCoachLog,
    setIsAnalyzing,
    updateCurrentBPM,
    addDataPoint,
    updateSyncScore,
    incrementElapsed,
    reset,
  } = useStrideSyncStore();

  const unsubscribeRef = useRef<(() => void) | null>(null);
  const recentDataRef = useRef<{ cadence: number; hr: number }[]>([]);
  const analysisIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize with profile
  useEffect(() => {
    const profile = garminService.getHistoricalData();
    setRunnerProfile(profile);
  }, [setRunnerProfile]);

  // Handle biometric updates
  const handleBiometricsUpdate = useCallback((biometrics: LiveBiometrics) => {
    updateBiometrics(biometrics);

    // Track recent data
    recentDataRef.current.push({
      cadence: biometrics.cadence,
      hr: biometrics.heartRate,
    });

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

    // Add data point
    const dataPoint: DataPoint = {
      time: store.elapsedSeconds,
      cadence: biometrics.cadence,
      musicBpm: store.currentBPM,
      heartRate: biometrics.heartRate,
      syncScore: store.syncScore,
    };
    addDataPoint(dataPoint);

  }, [updateBiometrics, updateSyncScore, addDataPoint]);

  // Run AI analysis
  const runAnalysis = useCallback(async () => {
    const store = useStrideSyncStore.getState();
    if (!store.runnerProfile || !store.currentBiometrics) return;

    setIsAnalyzing(true);

    try {
      const decision = await miniMaxService.analyzeAndDecide(
        store.runnerProfile,
        store.currentBiometrics,
        recentDataRef.current
      );

      setCoachDecision(decision);
      setCoachLog(miniMaxService.getThinkingLog());

      // Update BPM
      const newBPM = miniMaxService.calculateCurrentBPM(decision, store.elapsedSeconds);
      updateCurrentBPM(newBPM);

    } catch (error) {
      console.error('AI analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [setIsAnalyzing, setCoachDecision, setCoachLog, updateCurrentBPM]);

  // Update BPM based on elapsed time
  const updateBPMForTime = useCallback(() => {
    const store = useStrideSyncStore.getState();
    if (store.coachDecision) {
      const newBPM = miniMaxService.calculateCurrentBPM(
        store.coachDecision,
        store.elapsedSeconds
      );
      updateCurrentBPM(newBPM);
    }
  }, [updateCurrentBPM]);

  // Start session
  const handleStart = useCallback(() => {
    reset();
    startSession();
    recentDataRef.current = [];

    // Subscribe to biometrics
    unsubscribeRef.current = garminService.getLiveStream(handleBiometricsUpdate);

    // Start elapsed counter
    elapsedIntervalRef.current = setInterval(() => {
      incrementElapsed();
      updateBPMForTime();
    }, 1000);

    // Initial analysis after 5 seconds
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

  // Cleanup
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
    chartData,
    handleStart,
    handleStop,
    runAnalysis,
  };
}

export default useStrideSession;
