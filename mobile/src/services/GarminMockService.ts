/**
 * GarminMockService.ts
 * Simulates Garmin Connect API for development
 * Provides historical data and real-time biometric streaming
 */

import { RunnerProfile, LiveBiometrics } from '../types';

type BiometricSubscriber = (data: LiveBiometrics) => void;

class GarminMockService {
  private subscribers: Set<BiometricSubscriber> = new Set();
  private streamInterval: ReturnType<typeof setInterval> | null = null;
  private elapsedSeconds: number = 0;
  private baselineCadence: number = 168;
  private baselineHR: number = 145;
  private isInInterval: boolean = false;

  /**
   * Returns historical runner profile
   */
  getHistoricalData(): RunnerProfile {
    return {
      user: 'RunnerAlpha',
      avgCadence: 168,
      maxHR: 185,
      thresholdPace: '5:30/km',
      fitnessLevel: 'intermediate',
    };
  }

  /**
   * Starts live biometric stream
   */
  getLiveStream(callback: BiometricSubscriber): () => void {
    this.subscribers.add(callback);

    if (!this.streamInterval) {
      this.elapsedSeconds = 0;
      this.startStreaming();
    }

    return () => {
      this.subscribers.delete(callback);
      if (this.subscribers.size === 0) {
        this.stopStreaming();
      }
    };
  }

  private startStreaming() {
    this.streamInterval = setInterval(() => {
      this.elapsedSeconds++;
      const biometrics = this.generateBiometrics();

      this.subscribers.forEach(subscriber => {
        subscriber(biometrics);
      });
    }, 1000);
  }

  private stopStreaming() {
    if (this.streamInterval) {
      clearInterval(this.streamInterval);
      this.streamInterval = null;
    }
  }

  /**
   * Generates realistic biometric data
   */
  private generateBiometrics(): LiveBiometrics {
    const elapsed = this.elapsedSeconds;

    // Warmup phase (first 2 minutes)
    const warmupFactor = Math.min(elapsed / 120, 1);

    // Interval detection (4-minute cycles)
    const cyclePosition = elapsed % 240;
    this.isInInterval = cyclePosition >= 120;

    // Calculate cadence
    let targetCadence = this.baselineCadence * (0.85 + 0.15 * warmupFactor);
    if (this.isInInterval && warmupFactor === 1) {
      const intervalProgress = (cyclePosition - 120) / 120;
      targetCadence = this.baselineCadence * (1 + 0.1 * intervalProgress);
    }

    // Add natural variation (±3 SPM)
    const cadenceNoise = (Math.random() - 0.5) * 6;
    const cadence = Math.round(targetCadence + cadenceNoise);

    // Calculate HR
    let targetHR = this.baselineHR * (0.8 + 0.2 * warmupFactor);
    if (this.isInInterval && warmupFactor === 1) {
      const intervalProgress = (cyclePosition - 120) / 120;
      targetHR = this.baselineHR + 25 * intervalProgress;
    }

    // Add HR variation (±2 BPM)
    const hrNoise = (Math.random() - 0.5) * 4;
    const heartRate = Math.round(targetHR + hrNoise);

    // Calculate pace
    const strideLength = 1.1;
    const speedMps = (cadence * strideLength) / 60;
    const paceSeconds = 1000 / speedMps;
    const paceMinutes = Math.floor(paceSeconds / 60);
    const paceRemainder = Math.round(paceSeconds % 60);
    const pace = `${paceMinutes}:${paceRemainder.toString().padStart(2, '0')}/km`;

    // Distance
    const distance = Math.round(elapsed * speedMps);

    return {
      timestamp: Date.now(),
      cadence,
      heartRate,
      pace,
      distance,
    };
  }

  /**
   * Reset the simulation
   */
  reset() {
    this.stopStreaming();
    this.elapsedSeconds = 0;
    this.baselineCadence = 168;
    this.baselineHR = 145;
  }

  /**
   * Get elapsed seconds
   */
  getElapsedSeconds(): number {
    return this.elapsedSeconds;
  }
}

export const garminService = new GarminMockService();
export default GarminMockService;
