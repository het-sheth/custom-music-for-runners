/**
 * GarminFileService.ts
 * Parses FIT and TCX files exported from Garmin Connect
 * Provides playback functionality for demo purposes
 */

import { RunnerProfile, LiveBiometrics } from '../types';

// Workout data point from parsed file
export interface WorkoutDataPoint {
  timestamp: Date;
  elapsedSeconds: number;
  cadence: number;        // SPM (steps per minute = running_cadence * 2)
  heartRate: number;      // BPM
  speed?: number;         // m/s
  distance?: number;      // meters
  altitude?: number;      // meters
  latitude?: number;
  longitude?: number;
}

// Parsed workout summary
export interface ParsedWorkout {
  fileName: string;
  sport: string;
  startTime: Date;
  totalDuration: number;  // seconds
  totalDistance: number;  // meters
  avgCadence: number;
  maxCadence: number;
  avgHeartRate: number;
  maxHeartRate: number;
  avgPace: string;        // min/km
  dataPoints: WorkoutDataPoint[];
}

type BiometricSubscriber = (data: LiveBiometrics) => void;

class GarminFileService {
  private currentWorkout: ParsedWorkout | null = null;
  private subscribers: Set<BiometricSubscriber> = new Set();
  private playbackInterval: ReturnType<typeof setInterval> | null = null;
  private currentIndex: number = 0;
  private playbackSpeed: number = 1; // 1x, 2x, 4x speed

  /**
   * Parse a FIT file (binary format)
   */
  async parseFitFile(file: File): Promise<ParsedWorkout> {
    const FitParser = (await import('fit-file-parser')).default;

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const buffer = e.target?.result as ArrayBuffer;
          const fitParser = new FitParser({
            force: true,
            speedUnit: 'km/h',
            lengthUnit: 'km',
            temperatureUnit: 'celsius',
            elapsedRecordField: true,
            mode: 'cascade',
          });

          fitParser.parse(buffer, (error: Error | null, data: FitData) => {
            if (error) {
              reject(error);
              return;
            }

            const workout = this.processFitData(data, file.name);
            this.currentWorkout = workout;
            resolve(workout);
          });
        } catch (err) {
          reject(err);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Parse a TCX file (XML format)
   */
  async parseTcxFile(file: File): Promise<ParsedWorkout> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const xmlString = e.target?.result as string;
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

          const workout = this.processTcxData(xmlDoc, file.name);
          this.currentWorkout = workout;
          resolve(workout);
        } catch (err) {
          reject(err);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  /**
   * Auto-detect file type and parse
   */
  async parseFile(file: File): Promise<ParsedWorkout> {
    const extension = file.name.toLowerCase().split('.').pop();

    if (extension === 'fit') {
      return this.parseFitFile(file);
    } else if (extension === 'tcx') {
      return this.parseTcxFile(file);
    } else {
      throw new Error(`Unsupported file format: ${extension}. Please use .fit or .tcx files.`);
    }
  }

  /**
   * Process FIT file data into our format
   */
  private processFitData(data: FitData, fileName: string): ParsedWorkout {
    const records = data.records || [];
    const session = data.sessions?.[0] || {};
    const activity = data.activity || {};

    const dataPoints: WorkoutDataPoint[] = [];
    let startTime: Date | null = null;

    for (const record of records) {
      if (!startTime && record.timestamp) {
        startTime = new Date(record.timestamp);
      }

      // FIT files store cadence as cycles/minute, running is steps/min / 2
      // So we multiply by 2 to get SPM
      const cadence = record.cadence ? record.cadence * 2 : 0;

      if (record.timestamp && (cadence > 0 || record.heart_rate)) {
        const timestamp = new Date(record.timestamp);
        const elapsedSeconds = startTime
          ? Math.floor((timestamp.getTime() - startTime.getTime()) / 1000)
          : 0;

        dataPoints.push({
          timestamp,
          elapsedSeconds,
          cadence: cadence || 0,
          heartRate: record.heart_rate || 0,
          speed: record.speed || 0,
          distance: record.distance || 0,
          altitude: record.altitude || record.enhanced_altitude || 0,
          latitude: record.position_lat,
          longitude: record.position_long,
        });
      }
    }

    // Calculate averages
    const validCadences = dataPoints.filter(p => p.cadence > 0).map(p => p.cadence);
    const validHRs = dataPoints.filter(p => p.heartRate > 0).map(p => p.heartRate);

    const avgCadence = validCadences.length > 0
      ? Math.round(validCadences.reduce((a, b) => a + b, 0) / validCadences.length)
      : 0;
    const maxCadence = validCadences.length > 0 ? Math.max(...validCadences) : 0;
    const avgHeartRate = validHRs.length > 0
      ? Math.round(validHRs.reduce((a, b) => a + b, 0) / validHRs.length)
      : 0;
    const maxHeartRate = validHRs.length > 0 ? Math.max(...validHRs) : 0;

    const totalDistance = session.total_distance || dataPoints[dataPoints.length - 1]?.distance || 0;
    const totalDuration = session.total_timer_time || dataPoints[dataPoints.length - 1]?.elapsedSeconds || 0;

    // Calculate pace (min/km)
    const avgPace = totalDistance > 0 && totalDuration > 0
      ? this.formatPace(totalDuration / (totalDistance / 1000))
      : '--:--';

    return {
      fileName,
      sport: session.sport || activity.type || 'running',
      startTime: startTime || new Date(),
      totalDuration,
      totalDistance,
      avgCadence,
      maxCadence,
      avgHeartRate,
      maxHeartRate,
      avgPace,
      dataPoints,
    };
  }

  /**
   * Process TCX XML data into our format
   */
  private processTcxData(xmlDoc: Document, fileName: string): ParsedWorkout {
    const dataPoints: WorkoutDataPoint[] = [];

    // Get activity info
    const activity = xmlDoc.querySelector('Activity');
    const sport = activity?.getAttribute('Sport') || 'Running';

    // Get all trackpoints
    const trackpoints = xmlDoc.querySelectorAll('Trackpoint');
    let startTime: Date | null = null;

    trackpoints.forEach((tp) => {
      const timeEl = tp.querySelector('Time');
      const hrEl = tp.querySelector('HeartRateBpm Value');
      const cadenceEl = tp.querySelector('Cadence') || tp.querySelector('RunCadence');
      const distanceEl = tp.querySelector('DistanceMeters');
      const altitudeEl = tp.querySelector('AltitudeMeters');
      const positionEl = tp.querySelector('Position');

      if (timeEl) {
        const timestamp = new Date(timeEl.textContent || '');

        if (!startTime) {
          startTime = timestamp;
        }

        const elapsedSeconds = Math.floor((timestamp.getTime() - startTime.getTime()) / 1000);

        // TCX cadence is already in SPM for running
        const cadence = cadenceEl ? parseInt(cadenceEl.textContent || '0', 10) * 2 : 0;
        const heartRate = hrEl ? parseInt(hrEl.textContent || '0', 10) : 0;

        if (cadence > 0 || heartRate > 0) {
          dataPoints.push({
            timestamp,
            elapsedSeconds,
            cadence,
            heartRate,
            distance: distanceEl ? parseFloat(distanceEl.textContent || '0') : 0,
            altitude: altitudeEl ? parseFloat(altitudeEl.textContent || '0') : 0,
            latitude: positionEl?.querySelector('LatitudeDegrees')
              ? parseFloat(positionEl.querySelector('LatitudeDegrees')?.textContent || '0')
              : undefined,
            longitude: positionEl?.querySelector('LongitudeDegrees')
              ? parseFloat(positionEl.querySelector('LongitudeDegrees')?.textContent || '0')
              : undefined,
          });
        }
      }
    });

    // Calculate statistics
    const validCadences = dataPoints.filter(p => p.cadence > 0).map(p => p.cadence);
    const validHRs = dataPoints.filter(p => p.heartRate > 0).map(p => p.heartRate);

    const avgCadence = validCadences.length > 0
      ? Math.round(validCadences.reduce((a, b) => a + b, 0) / validCadences.length)
      : 0;
    const maxCadence = validCadences.length > 0 ? Math.max(...validCadences) : 0;
    const avgHeartRate = validHRs.length > 0
      ? Math.round(validHRs.reduce((a, b) => a + b, 0) / validHRs.length)
      : 0;
    const maxHeartRate = validHRs.length > 0 ? Math.max(...validHRs) : 0;

    const totalDistance = dataPoints[dataPoints.length - 1]?.distance || 0;
    const totalDuration = dataPoints[dataPoints.length - 1]?.elapsedSeconds || 0;

    const avgPace = totalDistance > 0 && totalDuration > 0
      ? this.formatPace(totalDuration / (totalDistance / 1000))
      : '--:--';

    return {
      fileName,
      sport,
      startTime: startTime || new Date(),
      totalDuration,
      totalDistance,
      avgCadence,
      maxCadence,
      avgHeartRate,
      maxHeartRate,
      avgPace,
      dataPoints,
    };
  }

  /**
   * Generate runner profile from parsed workout
   */
  getRunnerProfile(): RunnerProfile {
    if (!this.currentWorkout) {
      return {
        user: 'Unknown',
        avg_cadence: 170,
        max_hr: 185,
        threshold_pace: '5:30/km',
      };
    }

    return {
      user: this.currentWorkout.fileName.replace(/\.(fit|tcx)$/i, ''),
      avg_cadence: this.currentWorkout.avgCadence,
      max_hr: this.currentWorkout.maxHeartRate + 10, // Estimate max HR
      threshold_pace: this.currentWorkout.avgPace,
      fitness_level: 'intermediate',
      training_goal: 'endurance',
    };
  }

  /**
   * Start playback of workout data
   */
  startPlayback(
    callback: BiometricSubscriber,
    speed: number = 1,
    startFromSeconds: number = 0
  ): () => void {
    if (!this.currentWorkout) {
      throw new Error('No workout loaded. Please parse a file first.');
    }

    this.subscribers.add(callback);
    this.playbackSpeed = speed;

    // Find starting index
    this.currentIndex = this.currentWorkout.dataPoints.findIndex(
      p => p.elapsedSeconds >= startFromSeconds
    );
    if (this.currentIndex === -1) this.currentIndex = 0;

    // Start playback if not already running
    if (!this.playbackInterval) {
      const intervalMs = 1000 / this.playbackSpeed;

      this.playbackInterval = setInterval(() => {
        this.emitNextDataPoint();
      }, intervalMs);
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
      if (this.subscribers.size === 0) {
        this.stopPlayback();
      }
    };
  }

  /**
   * Stop playback
   */
  stopPlayback(): void {
    if (this.playbackInterval) {
      clearInterval(this.playbackInterval);
      this.playbackInterval = null;
    }
    this.currentIndex = 0;
  }

  /**
   * Emit next data point to subscribers
   */
  private emitNextDataPoint(): void {
    if (!this.currentWorkout) return;

    const dataPoints = this.currentWorkout.dataPoints;

    if (this.currentIndex >= dataPoints.length) {
      // Loop back to start
      this.currentIndex = 0;
    }

    const point = dataPoints[this.currentIndex];

    // Convert to LiveBiometrics format
    const biometrics: LiveBiometrics = {
      timestamp: Date.now(),
      cadence: point.cadence,
      heart_rate: point.heartRate,
      pace: point.speed ? this.formatPace(1000 / point.speed) : undefined,
      distance: point.distance,
    };

    // Broadcast to all subscribers
    this.subscribers.forEach(subscriber => {
      subscriber(biometrics);
    });

    this.currentIndex++;
  }

  /**
   * Set playback speed (1x, 2x, 4x, etc.)
   */
  setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = speed;

    if (this.playbackInterval) {
      clearInterval(this.playbackInterval);
      const intervalMs = 1000 / this.playbackSpeed;
      this.playbackInterval = setInterval(() => {
        this.emitNextDataPoint();
      }, intervalMs);
    }
  }

  /**
   * Get current workout
   */
  getCurrentWorkout(): ParsedWorkout | null {
    return this.currentWorkout;
  }

  /**
   * Get playback progress
   */
  getPlaybackProgress(): { current: number; total: number; percentage: number } {
    if (!this.currentWorkout) {
      return { current: 0, total: 0, percentage: 0 };
    }

    const total = this.currentWorkout.dataPoints.length;
    const current = this.currentIndex;
    const percentage = total > 0 ? (current / total) * 100 : 0;

    return { current, total, percentage };
  }

  /**
   * Seek to specific position
   */
  seekTo(seconds: number): void {
    if (!this.currentWorkout) return;

    const index = this.currentWorkout.dataPoints.findIndex(
      p => p.elapsedSeconds >= seconds
    );
    if (index !== -1) {
      this.currentIndex = index;
    }
  }

  /**
   * Format pace as min:sec/km
   */
  private formatPace(secondsPerKm: number): string {
    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = Math.round(secondsPerKm % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
  }

  /**
   * Reset service
   */
  reset(): void {
    this.stopPlayback();
    this.currentWorkout = null;
    this.subscribers.clear();
  }
}

// Type definitions for FIT parser
interface FitRecord {
  timestamp?: string;
  cadence?: number;
  heart_rate?: number;
  speed?: number;
  distance?: number;
  altitude?: number;
  enhanced_altitude?: number;
  position_lat?: number;
  position_long?: number;
}

interface FitSession {
  sport?: string;
  total_distance?: number;
  total_timer_time?: number;
}

interface FitData {
  records?: FitRecord[];
  sessions?: FitSession[];
  activity?: { type?: string };
}

// Export singleton instance
export const garminFileService = new GarminFileService();
export default GarminFileService;
