import { Activity, RunnerAnalysis } from '../types';

/**
 * Service to analyze running activities and generate insights
 */
class RunningAnalysisService {
  /**
   * Analyze a collection of activities to generate runner profile
   */
  analyzeActivities(activities: Activity[]): RunnerAnalysis {
    if (activities.length === 0) {
      return this.getEmptyAnalysis();
    }

    const validActivities = activities.filter(
      (a) => a.duration > 0 && a.distance > 0
    );

    const totalDistance = validActivities.reduce((sum, a) => sum + a.distance, 0);
    const totalDuration = validActivities.reduce((sum, a) => sum + a.duration, 0);

    const avgPaceSeconds = totalDuration / totalDistance;
    const avgCadence = this.calculateAverage(validActivities, 'avgCadence');
    const avgHeartRate = this.calculateAverage(validActivities, 'avgHR');
    const maxHeartRate = Math.max(...validActivities.map((a) => a.maxHR).filter((hr) => hr > 0));

    return {
      totalActivities: validActivities.length,
      totalDistance,
      totalDuration,
      avgDistance: totalDistance / validActivities.length,
      avgDuration: totalDuration / validActivities.length,
      avgPaceSeconds,
      avgPace: this.formatPace(avgPaceSeconds),
      avgCadence,
      avgHeartRate,
      maxHeartRate,
      fitnessLevel: this.determineFitnessLevel(avgPaceSeconds, validActivities),
      preferredCadence: Math.round(avgCadence),
      recentTrend: this.calculateTrend(validActivities),
    };
  }

  /**
   * Calculate optimal BPM based on target pace
   * Research shows cadence ~180 SPM is optimal for most runners
   * BPM should match or be slightly above target cadence
   */
  calculateOptimalBPM(targetPace: string, analysis: RunnerAnalysis): number {
    const targetPaceSeconds = this.parsePace(targetPace);

    // Faster pace = higher cadence needed = higher BPM
    // Base cadence around 170-180 for most running
    let baseCadence = analysis.preferredCadence || 170;

    // Adjust based on pace difference from average
    const paceDiff = analysis.avgPaceSeconds - targetPaceSeconds;
    const cadenceAdjustment = paceDiff / 10; // ~1 SPM per 10 sec/km difference

    let optimalBPM = Math.round(baseCadence + cadenceAdjustment);

    // Clamp to reasonable range
    optimalBPM = Math.max(140, Math.min(200, optimalBPM));

    return optimalBPM;
  }

  /**
   * Get pace recommendations based on analysis
   */
  getPaceRecommendations(analysis: RunnerAnalysis): { label: string; pace: string }[] {
    const avgPaceSec = analysis.avgPaceSeconds;

    return [
      { label: 'Easy Run', pace: this.formatPace(avgPaceSec * 1.15) },
      { label: 'Average', pace: analysis.avgPace },
      { label: 'Tempo', pace: this.formatPace(avgPaceSec * 0.9) },
      { label: 'Fast', pace: this.formatPace(avgPaceSec * 0.85) },
    ];
  }

  /**
   * Convert pace string to seconds per km
   */
  parsePace(pace: string): number {
    const parts = pace.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    return 600; // Default 10:00/km
  }

  /**
   * Format seconds per km to "MM:SS" string
   */
  formatPace(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  private calculateAverage(
    activities: Activity[],
    field: keyof Activity
  ): number {
    const values = activities
      .map((a) => a[field] as number)
      .filter((v) => typeof v === 'number' && v > 0);

    if (values.length === 0) return 0;
    return values.reduce((sum, v) => sum + v, 0) / values.length;
  }

  private determineFitnessLevel(
    avgPaceSeconds: number,
    activities: Activity[]
  ): 'beginner' | 'intermediate' | 'advanced' | 'elite' {
    // Based on average pace per km
    if (avgPaceSeconds < 300) return 'elite';        // < 5:00/km
    if (avgPaceSeconds < 360) return 'advanced';     // < 6:00/km
    if (avgPaceSeconds < 450) return 'intermediate'; // < 7:30/km
    return 'beginner';
  }

  private calculateTrend(
    activities: Activity[]
  ): 'improving' | 'stable' | 'declining' {
    if (activities.length < 4) return 'stable';

    // Compare recent 3 activities with previous 3
    const recent = activities.slice(0, 3);
    const previous = activities.slice(3, 6);

    if (previous.length < 3) return 'stable';

    const recentAvgPace =
      recent.reduce((sum, a) => sum + a.duration / a.distance, 0) / 3;
    const previousAvgPace =
      previous.reduce((sum, a) => sum + a.duration / a.distance, 0) / 3;

    const diff = previousAvgPace - recentAvgPace;
    if (diff > 15) return 'improving';  // 15+ seconds faster
    if (diff < -15) return 'declining'; // 15+ seconds slower
    return 'stable';
  }

  private getEmptyAnalysis(): RunnerAnalysis {
    return {
      totalActivities: 0,
      totalDistance: 0,
      totalDuration: 0,
      avgDistance: 0,
      avgDuration: 0,
      avgPaceSeconds: 0,
      avgPace: '0:00',
      avgCadence: 0,
      avgHeartRate: 0,
      maxHeartRate: 0,
      fitnessLevel: 'beginner',
      preferredCadence: 170,
      recentTrend: 'stable',
    };
  }
}

export const runningAnalysisService = new RunningAnalysisService();
export default runningAnalysisService;
