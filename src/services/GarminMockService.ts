/**
 * GarminMockService.ts
 * Simulates Garmin Connect API for development and testing
 * Provides historical data and real-time biometric streaming
 */

import { RunnerProfile, LiveBiometrics } from '../types';

// Subscriber type for live stream
type BiometricSubscriber = (data: LiveBiometrics) => void;

class GarminMockService {
  private subscribers: Set<BiometricSubscriber> = new Set();
  private streamInterval: ReturnType<typeof setInterval> | null = null;
  private sessionStartTime: number = 0;
  private baselineCadence: number = 168;
  private baselineHR: number = 145;

  // Simulation state
  private elapsedSeconds: number = 0;
  private isInInterval: boolean = false;
  private intervalPhase: 'rest' | 'work' = 'rest';

  /**
   * Returns historical runner profile data
   * Simulates Garmin Connect historical metrics
   */
  getHistoricalData(): RunnerProfile {
    return {
      user: "RunnerAlpha",
      avg_cadence: 168,
      max_hr: 185,
      threshold_pace: "5:30/km",
      fitness_level: 'intermediate',
      training_goal: 'endurance'
    };
  }

  /**
   * Get extended historical metrics for analysis
   */
  getExtendedMetrics() {
    return {
      profile: this.getHistoricalData(),
      recentRuns: [
        { date: '2024-01-15', distance: 10.2, avgCadence: 170, avgHR: 148, avgPace: '5:25/km' },
        { date: '2024-01-13', distance: 5.0, avgCadence: 175, avgHR: 155, avgPace: '5:10/km' },
        { date: '2024-01-11', distance: 8.5, avgCadence: 166, avgHR: 142, avgPace: '5:45/km' },
        { date: '2024-01-09', distance: 12.0, avgCadence: 165, avgHR: 140, avgPace: '5:50/km' },
        { date: '2024-01-07', distance: 6.0, avgCadence: 172, avgHR: 152, avgPace: '5:20/km' },
      ],
      vo2max: 48,
      lactateThreshold: 172, // HR at lactate threshold
      cadenceZones: {
        recovery: { min: 155, max: 165 },
        aerobic: { min: 165, max: 175 },
        threshold: { min: 175, max: 185 },
        vo2max: { min: 185, max: 195 }
      },
      hrZones: {
        zone1: { min: 100, max: 120 },
        zone2: { min: 120, max: 140 },
        zone3: { min: 140, max: 160 },
        zone4: { min: 160, max: 175 },
        zone5: { min: 175, max: 195 }
      }
    };
  }

  /**
   * Starts the live biometric stream
   * Pushes cadence and HR data every second
   */
  getLiveStream(callback: BiometricSubscriber): () => void {
    this.subscribers.add(callback);

    // Start streaming if not already running
    if (!this.streamInterval) {
      this.sessionStartTime = Date.now();
      this.elapsedSeconds = 0;
      this.startStreaming();
    }

    // Return unsubscribe function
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

      // Broadcast to all subscribers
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
   * Generates realistic biometric data with natural variation
   * Simulates actual running patterns including:
   * - Gradual warmup
   * - Natural cadence fluctuation
   * - HR response to effort
   * - Interval training patterns
   */
  private generateBiometrics(): LiveBiometrics {
    const elapsed = this.elapsedSeconds;

    // Warmup phase (first 2 minutes)
    const warmupFactor = Math.min(elapsed / 120, 1);

    // Determine if we're in an interval (every 4 minutes, alternate 2 min work/rest)
    const cyclePosition = elapsed % 240; // 4-minute cycle
    this.isInInterval = cyclePosition >= 120;
    this.intervalPhase = this.isInInterval ? 'work' : 'rest';

    // Calculate target cadence based on phase
    let targetCadence = this.baselineCadence;
    if (this.isInInterval) {
      // During intervals, increase cadence by up to 10%
      const intervalProgress = (cyclePosition - 120) / 120;
      targetCadence = this.baselineCadence * (1 + 0.1 * intervalProgress);
    }

    // Apply warmup factor
    targetCadence = this.baselineCadence * (0.85 + 0.15 * warmupFactor);
    if (this.isInInterval && warmupFactor === 1) {
      const intervalProgress = (cyclePosition - 120) / 120;
      targetCadence = this.baselineCadence * (1 + 0.1 * intervalProgress);
    }

    // Add natural variation (±3 SPM)
    const cadenceNoise = (Math.random() - 0.5) * 6;
    const cadence = Math.round(targetCadence + cadenceNoise);

    // Heart rate responds to effort with a delay
    let targetHR = this.baselineHR;
    if (this.isInInterval) {
      // HR increases during intervals
      const intervalProgress = (cyclePosition - 120) / 120;
      targetHR = this.baselineHR + 25 * intervalProgress;
    }

    // Apply warmup factor to HR
    targetHR = this.baselineHR * (0.8 + 0.2 * warmupFactor);
    if (this.isInInterval && warmupFactor === 1) {
      const intervalProgress = (cyclePosition - 120) / 120;
      targetHR = this.baselineHR + 25 * intervalProgress;
    }

    // Add HR variation (±2 BPM)
    const hrNoise = (Math.random() - 0.5) * 4;
    const heart_rate = Math.round(targetHR + hrNoise);

    // Calculate pace from cadence (simplified model)
    const strideLength = 1.1; // meters, typical for recreational runner
    const speedMps = (cadence * strideLength) / 60;
    const paceSeconds = 1000 / speedMps;
    const paceMinutes = Math.floor(paceSeconds / 60);
    const paceRemainder = Math.round(paceSeconds % 60);
    const pace = `${paceMinutes}:${paceRemainder.toString().padStart(2, '0')}/km`;

    // Distance covered
    const distance = (elapsed * speedMps);

    return {
      timestamp: Date.now(),
      cadence,
      heart_rate,
      pace,
      distance: Math.round(distance)
    };
  }

  /**
   * Manually set training mode for testing
   */
  setTrainingMode(mode: 'steady' | 'interval') {
    if (mode === 'interval') {
      this.baselineCadence = 170;
      this.baselineHR = 150;
    } else {
      this.baselineCadence = 168;
      this.baselineHR = 145;
    }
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
   * Get current session stats
   */
  getSessionStats() {
    return {
      duration: this.elapsedSeconds,
      isActive: this.streamInterval !== null,
      currentPhase: this.intervalPhase,
      isInInterval: this.isInInterval
    };
  }
}

// Export singleton instance
export const garminService = new GarminMockService();
export default GarminMockService;
