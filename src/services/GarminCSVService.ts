/**
 * GarminCSVService.ts
 * Parses Garmin Connect CSV exports and generates realistic live data
 * based on the user's actual historical running patterns
 */

import { RunnerProfile, LiveBiometrics } from '../types';

// Parsed activity from CSV
export interface GarminActivity {
  activityType: string;
  date: Date;
  title: string;
  distance: number;      // km
  calories: number;
  time: string;          // HH:MM:SS format
  durationSeconds: number;
  avgHR: number;
  maxHR: number;
  avgCadence: number;    // SPM (already doubled in Garmin export)
  maxCadence: number;
  avgPace: string;       // MM:SS/km
  bestPace: string;
  steps: number;
}

// Aggregated stats from all activities
export interface RunnerStats {
  totalActivities: number;
  totalDistance: number;
  totalTime: number;
  avgCadence: number;
  maxCadence: number;
  avgHR: number;
  maxHR: number;
  avgPace: string;
  cadenceRange: { min: number; max: number };
  hrRange: { min: number; max: number };
}

type BiometricSubscriber = (data: LiveBiometrics) => void;

class GarminCSVService {
  private activities: GarminActivity[] = [];
  private stats: RunnerStats | null = null;
  private subscribers: Set<BiometricSubscriber> = new Set();
  private streamInterval: ReturnType<typeof setInterval> | null = null;
  private elapsedSeconds: number = 0;
  private currentActivityIndex: number = 0;

  // Simulation state based on real data
  private baselineCadence: number = 130;
  private baselineHR: number = 165;
  private cadenceVariation: number = 10;
  private hrVariation: number = 15;

  /**
   * Parse CSV content from Garmin Connect export
   */
  parseCSV(csvContent: string): GarminActivity[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    // Parse header
    const headers = this.parseCSVLine(lines[0]);

    // Find column indices
    const colIndex = {
      activityType: headers.indexOf('Activity Type'),
      date: headers.indexOf('Date'),
      title: headers.indexOf('Title'),
      distance: headers.indexOf('Distance'),
      calories: headers.indexOf('Calories'),
      time: headers.indexOf('Time'),
      avgHR: headers.indexOf('Avg HR'),
      maxHR: headers.indexOf('Max HR'),
      avgCadence: headers.indexOf('Avg Run Cadence'),
      maxCadence: headers.indexOf('Max Run Cadence'),
      avgPace: headers.indexOf('Avg Pace'),
      bestPace: headers.indexOf('Best Pace'),
      steps: headers.indexOf('Steps'),
    };

    // Parse data rows
    this.activities = [];
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      if (values.length < 10) continue;

      const activity = this.parseActivity(values, colIndex);
      if (activity && activity.avgCadence > 0) {
        this.activities.push(activity);
      }
    }

    // Calculate aggregate stats
    this.calculateStats();

    return this.activities;
  }

  /**
   * Parse a single CSV line handling quoted values
   */
  private parseCSVLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    return values;
  }

  /**
   * Parse a single activity row
   */
  private parseActivity(
    values: string[],
    colIndex: Record<string, number>
  ): GarminActivity | null {
    try {
      const timeStr = values[colIndex.time] || '00:00:00';
      const durationSeconds = this.parseTimeToSeconds(timeStr);

      // Parse cadence - Garmin exports running cadence as steps/min for one foot
      // We need to double it for total SPM, but check if it's already doubled
      let avgCadence = this.parseNumber(values[colIndex.avgCadence]);
      let maxCadence = this.parseNumber(values[colIndex.maxCadence]);

      // If cadence seems too low (< 100), it might be single-foot cadence
      // Typical running cadence is 150-200 SPM total
      if (avgCadence > 0 && avgCadence < 100) {
        avgCadence *= 2;
        maxCadence *= 2;
      }

      return {
        activityType: values[colIndex.activityType] || 'Running',
        date: new Date(values[colIndex.date]),
        title: values[colIndex.title]?.replace(/"/g, '') || 'Running',
        distance: this.parseNumber(values[colIndex.distance]),
        calories: this.parseNumber(values[colIndex.calories]),
        time: timeStr,
        durationSeconds,
        avgHR: this.parseNumber(values[colIndex.avgHR]),
        maxHR: this.parseNumber(values[colIndex.maxHR]),
        avgCadence,
        maxCadence,
        avgPace: values[colIndex.avgPace] || '--:--',
        bestPace: values[colIndex.bestPace] || '--:--',
        steps: this.parseNumber(values[colIndex.steps]?.replace(/,/g, '')),
      };
    } catch {
      return null;
    }
  }

  /**
   * Parse number from string, handling commas and dashes
   */
  private parseNumber(value: string): number {
    if (!value || value === '--' || value === '') return 0;
    const cleaned = value.replace(/,/g, '').replace(/"/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  /**
   * Parse time string (HH:MM:SS or MM:SS.s) to seconds
   */
  private parseTimeToSeconds(timeStr: string): number {
    if (!timeStr || timeStr === '--') return 0;

    const parts = timeStr.split(':');
    if (parts.length === 3) {
      // HH:MM:SS
      return (
        parseInt(parts[0]) * 3600 +
        parseInt(parts[1]) * 60 +
        parseFloat(parts[2])
      );
    } else if (parts.length === 2) {
      // MM:SS
      return parseInt(parts[0]) * 60 + parseFloat(parts[1]);
    }
    return 0;
  }

  /**
   * Calculate aggregate statistics from all activities
   */
  private calculateStats(): void {
    if (this.activities.length === 0) {
      this.stats = null;
      return;
    }

    const validActivities = this.activities.filter(a => a.avgCadence > 0 && a.avgHR > 0);

    const totalDistance = this.activities.reduce((sum, a) => sum + a.distance, 0);
    const totalTime = this.activities.reduce((sum, a) => sum + a.durationSeconds, 0);

    const cadences = validActivities.map(a => a.avgCadence);
    const hrs = validActivities.map(a => a.avgHR);
    const maxHRs = validActivities.map(a => a.maxHR).filter(h => h > 0);

    const avgCadence = cadences.length > 0
      ? Math.round(cadences.reduce((a, b) => a + b, 0) / cadences.length)
      : 130;

    const avgHR = hrs.length > 0
      ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length)
      : 165;

    const maxHR = maxHRs.length > 0 ? Math.max(...maxHRs) : 200;
    const maxCadence = cadences.length > 0 ? Math.max(...cadences) : 180;

    // Calculate average pace
    const avgPaceSeconds = totalDistance > 0 ? totalTime / totalDistance : 0;
    const avgPace = this.formatPace(avgPaceSeconds);

    this.stats = {
      totalActivities: this.activities.length,
      totalDistance,
      totalTime,
      avgCadence,
      maxCadence,
      avgHR,
      maxHR,
      avgPace,
      cadenceRange: {
        min: Math.min(...cadences.filter(c => c > 0)),
        max: Math.max(...cadences),
      },
      hrRange: {
        min: Math.min(...hrs.filter(h => h > 0)),
        max: Math.max(...maxHRs),
      },
    };

    // Set baseline values for simulation
    this.baselineCadence = avgCadence;
    this.baselineHR = avgHR;
    this.cadenceVariation = Math.round((maxCadence - avgCadence) / 2);
    this.hrVariation = Math.round((maxHR - avgHR) / 2);

    console.log('📊 Garmin CSV Stats:', this.stats);
  }

  /**
   * Format pace as MM:SS/km
   */
  private formatPace(secondsPerKm: number): string {
    if (secondsPerKm <= 0) return '--:--';
    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = Math.round(secondsPerKm % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
  }

  /**
   * Get runner profile based on historical data
   */
  getRunnerProfile(): RunnerProfile {
    if (!this.stats) {
      return {
        user: 'Unknown Runner',
        avg_cadence: 170,
        max_hr: 200,
        threshold_pace: '6:00/km',
      };
    }

    return {
      user: 'You',
      avg_cadence: this.stats.avgCadence,
      max_hr: this.stats.maxHR,
      threshold_pace: this.stats.avgPace,
      fitness_level: this.determineFitnessLevel(),
      training_goal: 'endurance',
    };
  }

  /**
   * Determine fitness level based on pace and HR
   */
  private determineFitnessLevel(): 'beginner' | 'intermediate' | 'advanced' | 'elite' {
    if (!this.stats) return 'intermediate';

    // Based on average pace (seconds per km)
    const avgPaceParts = this.stats.avgPace.split(':');
    const avgPaceSeconds = parseInt(avgPaceParts[0]) * 60 + parseInt(avgPaceParts[1] || '0');

    if (avgPaceSeconds < 270) return 'elite';      // < 4:30/km
    if (avgPaceSeconds < 330) return 'advanced';   // < 5:30/km
    if (avgPaceSeconds < 420) return 'intermediate'; // < 7:00/km
    return 'beginner';
  }

  /**
   * Get aggregated stats
   */
  getStats(): RunnerStats | null {
    return this.stats;
  }

  /**
   * Get all parsed activities
   */
  getActivities(): GarminActivity[] {
    return this.activities;
  }

  /**
   * Start live data stream based on historical patterns
   */
  startLiveStream(callback: BiometricSubscriber): () => void {
    this.subscribers.add(callback);
    this.elapsedSeconds = 0;

    if (!this.streamInterval) {
      this.streamInterval = setInterval(() => {
        this.elapsedSeconds++;
        const biometrics = this.generateRealisticBiometrics();
        this.subscribers.forEach(sub => sub(biometrics));
      }, 1000);
    }

    return () => {
      this.subscribers.delete(callback);
      if (this.subscribers.size === 0) {
        this.stopStream();
      }
    };
  }

  /**
   * Stop the live stream
   */
  stopStream(): void {
    if (this.streamInterval) {
      clearInterval(this.streamInterval);
      this.streamInterval = null;
    }
    this.elapsedSeconds = 0;
  }

  /**
   * Generate realistic biometrics based on user's historical data
   */
  private generateRealisticBiometrics(): LiveBiometrics {
    const elapsed = this.elapsedSeconds;

    // Warmup phase (first 3 minutes)
    const warmupFactor = Math.min(elapsed / 180, 1);

    // Simulate interval pattern based on user's typical workout
    // Every 4 minutes, alternate between steady and push phases
    const cyclePosition = elapsed % 240;
    const isInPushPhase = cyclePosition >= 120 && cyclePosition < 180;

    // Calculate target cadence
    let targetCadence = this.baselineCadence;

    // Apply warmup
    targetCadence = this.baselineCadence * (0.9 + 0.1 * warmupFactor);

    // Apply push phase boost (5-10% increase)
    if (isInPushPhase && warmupFactor >= 1) {
      const pushProgress = (cyclePosition - 120) / 60;
      targetCadence = this.baselineCadence * (1 + 0.08 * pushProgress);
    }

    // Add natural variation (based on user's typical range)
    const cadenceNoise = (Math.random() - 0.5) * 8;
    const cadence = Math.round(Math.max(100, targetCadence + cadenceNoise));

    // Calculate HR (responds to cadence with slight delay)
    let targetHR = this.baselineHR;

    // Warmup HR
    targetHR = this.baselineHR * (0.85 + 0.15 * warmupFactor);

    // HR increases during push phase
    if (isInPushPhase && warmupFactor >= 1) {
      const pushProgress = (cyclePosition - 120) / 60;
      targetHR = this.baselineHR + (this.hrVariation * pushProgress);
    }

    // HR noise
    const hrNoise = (Math.random() - 0.5) * 6;
    const heart_rate = Math.round(Math.max(100, targetHR + hrNoise));

    // Calculate pace from cadence
    const strideLength = 1.0 + (cadence - 130) * 0.003; // Rough estimate
    const speedMps = (cadence * strideLength) / 60 / 2; // Divide by 2 for steps to strides
    const paceSeconds = speedMps > 0 ? 1000 / speedMps : 600;
    const paceMinutes = Math.floor(paceSeconds / 60);
    const paceRemainder = Math.round(paceSeconds % 60);
    const pace = `${paceMinutes}:${paceRemainder.toString().padStart(2, '0')}/km`;

    // Distance covered
    const distance = Math.round(elapsed * speedMps);

    return {
      timestamp: Date.now(),
      cadence,
      heart_rate,
      pace,
      distance,
    };
  }

  /**
   * Reset the service
   */
  reset(): void {
    this.stopStream();
    this.activities = [];
    this.stats = null;
    this.elapsedSeconds = 0;
  }
}

// Export singleton instance
export const garminCSVService = new GarminCSVService();
export default GarminCSVService;
