/**
 * MiniMaxService.ts
 * MiniMax M2.1 Reasoning Engine
 * Digital Performance Coach with Interleaved Thinking
 */

import {
  RunnerProfile,
  LiveBiometrics,
  CoachDecision,
  CoachLogEntry,
  PerformanceMode,
} from '../types';

// Research-backed constants from PLOS One (2024)
const RESEARCH = {
  O2_REDUCTION_OPTIMAL_SYNC: 0.05,
  CADENCE_BOOST_MIN: 0.05,
  CADENCE_BOOST_MAX: 0.10,
  INTERVAL_DURATION: 240,
  HR_THRESHOLD_ENDURANCE: 0.75,
  HR_THRESHOLD_INTERVAL: 0.85,
};

// API base URL - set this to your Vercel deployment URL
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || null;

class MiniMaxService {
  private apiBaseUrl: string | null = API_BASE_URL;
  private thinkingLog: CoachLogEntry[] = [];
  private lastDecision: CoachDecision | null = null;

  constructor() {
    // API URL comes from environment or is set manually
  }

  /**
   * Set API base URL for backend calls
   */
  setApiUrl(url: string) {
    this.apiBaseUrl = url;
  }

  /**
   * Analyzes biometrics and determines optimal performance mode
   * Calls backend API if configured, otherwise uses local analysis
   */
  async analyzeAndDecide(
    profile: RunnerProfile,
    currentBiometrics: LiveBiometrics,
    recentDataPoints: { cadence: number; hr: number }[]
  ): Promise<CoachDecision> {
    this.thinkingLog = [];

    // Try backend API first if configured
    if (this.apiBaseUrl) {
      try {
        const response = await fetch(`${this.apiBaseUrl}/api/coach`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cadence: currentBiometrics.cadence,
            heartRate: currentBiometrics.heartRate,
            avgCadence: profile.avgCadence,
            maxHR: profile.maxHR,
            recentData: recentDataPoints,
          }),
        });

        if (response.ok) {
          const data = await response.json();

          // Convert API response to CoachDecision
          const decision: CoachDecision = {
            mode: data.mode,
            reasoning: data.reasoning,
            bpmStart: data.bpmStart,
            bpmPeak: data.bpmPeak,
            progressionCurve: 'linear',
            researchCitation: 'PLOS One (2024)',
            confidence: data.confidence,
            timestamp: new Date(),
          };

          // Update thinking log from API
          if (data.thinkingLog) {
            data.thinkingLog.forEach((log: string) => {
              const match = log.match(/\[(\w+)\]\s*(.*)/);
              if (match) {
                this.addThinking(
                  match[1].toLowerCase() as CoachLogEntry['category'],
                  match[2]
                );
              }
            });
          }

          this.lastDecision = decision;
          return decision;
        }
      } catch (error) {
        console.warn('Backend API unavailable, using local analysis:', error);
      }
    }

    // Fallback to local analysis

    // Step 1: Analyze current state
    this.addThinking('analysis',
      `Analyzing "${profile.user}" biometrics:\n` +
      `• Current cadence: ${currentBiometrics.cadence} SPM\n` +
      `• Current HR: ${currentBiometrics.heartRate} BPM\n` +
      `• Historical avg: ${profile.avgCadence} SPM\n` +
      `• Max HR: ${profile.maxHR} BPM`
    );

    // Step 2: Calculate metrics
    const hrPercentage = currentBiometrics.heartRate / profile.maxHR;
    const cadenceVariance = this.calculateVariance(
      recentDataPoints.map(d => d.cadence)
    );
    const avgRecentCadence = recentDataPoints.length > 0
      ? recentDataPoints.reduce((sum, d) => sum + d.cadence, 0) / recentDataPoints.length
      : currentBiometrics.cadence;

    this.addThinking('analysis',
      `Computed metrics:\n` +
      `• HR at ${(hrPercentage * 100).toFixed(1)}% of max\n` +
      `• Cadence variance: ${cadenceVariance.toFixed(2)} (${cadenceVariance < 5 ? 'stable' : 'variable'})\n` +
      `• Avg recent cadence: ${avgRecentCadence.toFixed(1)} SPM`
    );

    // Step 3: Apply research
    this.addThinking('research',
      `PLOS One (2024) Auditory-Motor Sync:\n` +
      `• Exact BPM matching → ${RESEARCH.O2_REDUCTION_OPTIMAL_SYNC * 100}% O2 reduction\n` +
      `• Cadence boost: gradual to 110% triggers entrainment\n` +
      `• Endurance threshold: <${RESEARCH.HR_THRESHOLD_ENDURANCE * 100}% max HR\n` +
      `• Interval threshold: >${RESEARCH.HR_THRESHOLD_INTERVAL * 100}% max HR`
    );

    // Step 4: Make decision
    let mode: PerformanceMode;
    let bpmStart: number;
    let bpmPeak: number;
    let reasoning: string;
    let researchCitation: string;

    if (hrPercentage < RESEARCH.HR_THRESHOLD_ENDURANCE && cadenceVariance < 5) {
      // ENDURANCE MODE
      mode = 'ENDURANCE';
      bpmStart = Math.round(avgRecentCadence);
      bpmPeak = bpmStart;

      this.addThinking('decision',
        `DECISION: ENDURANCE MODE\n` +
        `• HR is ${(hrPercentage * 100).toFixed(1)}% (below ${RESEARCH.HR_THRESHOLD_ENDURANCE * 100}%)\n` +
        `• Cadence stable (variance: ${cadenceVariance.toFixed(2)})\n` +
        `• Strategy: Match BPM to cadence (${bpmStart}) for efficiency`
      );

      reasoning = `ENDURANCE MODE selected. HR at ${(hrPercentage * 100).toFixed(1)}% of max indicates aerobic zone. ` +
        `Matching music BPM to cadence (${bpmStart} SPM) reduces O2 consumption 5-7%.`;

      researchCitation = 'PLOS One (2024): Exact tempo matching reduces metabolic cost through neuromuscular efficiency.';

    } else {
      // INTERVAL MODE
      mode = 'INTERVAL';
      bpmStart = Math.round(avgRecentCadence);
      bpmPeak = Math.round(avgRecentCadence * (1 + RESEARCH.CADENCE_BOOST_MAX));

      this.addThinking('decision',
        `DECISION: INTERVAL MODE\n` +
        `• ${hrPercentage >= RESEARCH.HR_THRESHOLD_ENDURANCE
          ? `Elevated HR (${(hrPercentage * 100).toFixed(1)}%)`
          : `Cadence variability (${cadenceVariance.toFixed(2)})`}\n` +
        `• Strategy: Progressive BPM ${bpmStart} → ${bpmPeak} over 4 min\n` +
        `• 10% boost leverages motor entrainment`
      );

      reasoning = `INTERVAL MODE selected. ${hrPercentage >= RESEARCH.HR_THRESHOLD_ENDURANCE
        ? 'Elevated HR indicates high-intensity.'
        : 'Cadence variability detected.'} ` +
        `Progressive BPM: ${bpmStart} → ${bpmPeak} over 4 min triggers involuntary cadence boost.`;

      researchCitation = 'PLOS One (2024): Gradual 10% tempo increase triggers motor synchronization.';
    }

    // Step 5: Optimization
    this.addThinking('optimization',
      `Optimization params:\n` +
      `• BPM: ${bpmStart} → ${bpmPeak}\n` +
      `• Progression: ${mode === 'INTERVAL' ? 'linear/240s' : 'steady'}\n` +
      `• Sync tolerance: ±2 BPM`
    );

    const decision: CoachDecision = {
      mode,
      reasoning,
      bpmStart,
      bpmPeak,
      progressionCurve: 'linear',
      researchCitation,
      confidence: this.calculateConfidence(hrPercentage, cadenceVariance),
      timestamp: new Date(),
    };

    this.lastDecision = decision;
    return decision;
  }

  /**
   * Calculate real-time BPM based on decision and elapsed time
   */
  calculateCurrentBPM(decision: CoachDecision, elapsedSeconds: number): number {
    if (decision.mode === 'ENDURANCE') {
      return decision.bpmStart;
    }

    // INTERVAL mode: progressive increase
    const progress = Math.min(elapsedSeconds / RESEARCH.INTERVAL_DURATION, 1);
    const bpmRange = decision.bpmPeak - decision.bpmStart;

    return Math.round(decision.bpmStart + (bpmRange * progress));
  }

  /**
   * Get thinking log for display
   */
  getThinkingLog(): CoachLogEntry[] {
    return [...this.thinkingLog];
  }

  /**
   * Get last decision
   */
  getLastDecision(): CoachDecision | null {
    return this.lastDecision;
  }

  private addThinking(
    category: CoachLogEntry['category'],
    content: string
  ) {
    this.thinkingLog.push({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      category,
      content,
    });
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return Math.sqrt(squaredDiffs.reduce((sum, d) => sum + d, 0) / values.length);
  }

  private calculateConfidence(hrPercentage: number, cadenceVariance: number): number {
    let confidence = 85;

    if (hrPercentage > 0.70 && hrPercentage < 0.80) {
      confidence -= 10;
    }

    if (cadenceVariance > 8) {
      confidence -= 15;
    }

    return Math.max(50, Math.min(100, confidence));
  }
}

export const miniMaxService = new MiniMaxService();
export default MiniMaxService;
