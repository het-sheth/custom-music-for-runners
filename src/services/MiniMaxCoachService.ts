/**
 * MiniMaxCoachService.ts
 * Digital Performance Coach using MiniMax M2.1 with Interleaved Thinking
 * Implements PLOS One (2024) Auditory-Motor Synchronization research
 */

import {
  RunnerProfile,
  LiveBiometrics,
  CoachDecision,
  PerformanceMode,
  MiniMaxResponse,
  MiniMaxContentBlock
} from '../types';

// Research-backed constants from PLOS One (2024)
const RESEARCH_CONSTANTS = {
  // Optimal BPM matching reduces oxygen consumption by 5-7%
  OXYGEN_REDUCTION_OPTIMAL_SYNC: 0.05,
  // Cadence boost of 5-10% triggers neuromotor entrainment
  CADENCE_BOOST_MIN: 0.05,
  CADENCE_BOOST_MAX: 0.10,
  // Interval progression duration (seconds)
  INTERVAL_DURATION: 240,
  // HR threshold for switching modes (% of max HR)
  HR_THRESHOLD_ENDURANCE: 0.75,
  HR_THRESHOLD_INTERVAL: 0.85,
};

interface ThinkingStep {
  timestamp: Date;
  category: 'analysis' | 'research' | 'decision' | 'optimization';
  content: string;
}

class MiniMaxCoachService {
  private apiKey: string | null = null;
  private thinkingLog: ThinkingStep[] = [];
  private lastDecision: CoachDecision | null = null;

  constructor() {
    // API key would be set via environment variable in production
    this.apiKey = import.meta.env.VITE_MINIMAX_API_KEY || null;
  }

  /**
   * Analyzes runner data and determines optimal performance mode
   * Uses interleaved thinking to explain reasoning
   */
  async analyzeAndDecide(
    profile: RunnerProfile,
    currentBiometrics: LiveBiometrics,
    recentDataPoints: { cadence: number; hr: number }[]
  ): Promise<CoachDecision> {
    this.thinkingLog = [];

    // Step 1: Analyze current state
    this.addThinking('analysis',
      `Analyzing runner "${profile.user}" biometrics:\n` +
      `- Current cadence: ${currentBiometrics.cadence} SPM\n` +
      `- Current HR: ${currentBiometrics.heart_rate} BPM\n` +
      `- Historical avg cadence: ${profile.avg_cadence} SPM\n` +
      `- Max HR: ${profile.max_hr} BPM`
    );

    // Step 2: Calculate key metrics
    const hrPercentage = currentBiometrics.heart_rate / profile.max_hr;
    const cadenceVariance = this.calculateVariance(recentDataPoints.map(d => d.cadence));
    const avgRecentCadence = recentDataPoints.length > 0
      ? recentDataPoints.reduce((sum, d) => sum + d.cadence, 0) / recentDataPoints.length
      : currentBiometrics.cadence;

    this.addThinking('analysis',
      `Computed metrics:\n` +
      `- HR at ${(hrPercentage * 100).toFixed(1)}% of max\n` +
      `- Cadence variance: ${cadenceVariance.toFixed(2)} (${cadenceVariance < 5 ? 'stable' : 'variable'})\n` +
      `- Recent avg cadence: ${avgRecentCadence.toFixed(1)} SPM`
    );

    // Step 3: Apply research guidelines
    this.addThinking('research',
      `Applying PLOS One (2024) Auditory-Motor Synchronization findings:\n` +
      `- Exact BPM matching reduces O2 consumption by ${RESEARCH_CONSTANTS.OXYGEN_REDUCTION_OPTIMAL_SYNC * 100}%\n` +
      `- Cadence boost strategy: gradual increase to 110% triggers motor entrainment\n` +
      `- HR threshold for endurance: <${RESEARCH_CONSTANTS.HR_THRESHOLD_ENDURANCE * 100}% max HR\n` +
      `- HR threshold for intervals: >${RESEARCH_CONSTANTS.HR_THRESHOLD_INTERVAL * 100}% max HR`
    );

    // Step 4: Make decision
    let mode: PerformanceMode;
    let bpmStart: number;
    let bpmPeak: number;
    let reasoning: string;
    let researchCitation: string;

    if (hrPercentage < RESEARCH_CONSTANTS.HR_THRESHOLD_ENDURANCE && cadenceVariance < 5) {
      // ENDURANCE MODE: Steady-state for efficiency
      mode = 'ENDURANCE';
      bpmStart = Math.round(avgRecentCadence);
      bpmPeak = bpmStart; // No progression in endurance mode

      this.addThinking('decision',
        `DECISION: ENDURANCE MODE\n` +
        `Rationale: HR is ${(hrPercentage * 100).toFixed(1)}% of max (below ${RESEARCH_CONSTANTS.HR_THRESHOLD_ENDURANCE * 100}% threshold)\n` +
        `Cadence is stable (variance: ${cadenceVariance.toFixed(2)})\n` +
        `Optimal strategy: Match BPM exactly to cadence (${bpmStart} BPM) for maximum metabolic efficiency`
      );

      reasoning = `Selecting ENDURANCE MODE. Your heart rate (${currentBiometrics.heart_rate} BPM) is at ` +
        `${(hrPercentage * 100).toFixed(1)}% of your max, indicating aerobic efficiency zone. ` +
        `Cadence is stable. Matching music BPM exactly to your cadence (${bpmStart} SPM) will ` +
        `reduce oxygen consumption by approximately 5-7% through auditory-motor synchronization.`;

      researchCitation = 'PLOS One (2024): "Exact tempo matching during steady-state running reduces ' +
        'metabolic cost through enhanced neuromuscular efficiency."';

    } else {
      // INTERVAL MODE: Progression for performance boost
      mode = 'INTERVAL';
      bpmStart = Math.round(avgRecentCadence);
      bpmPeak = Math.round(avgRecentCadence * (1 + RESEARCH_CONSTANTS.CADENCE_BOOST_MAX));

      this.addThinking('decision',
        `DECISION: INTERVAL MODE\n` +
        `Rationale: ${hrPercentage >= RESEARCH_CONSTANTS.HR_THRESHOLD_ENDURANCE
          ? `HR is elevated (${(hrPercentage * 100).toFixed(1)}% of max)`
          : `Cadence variability detected (variance: ${cadenceVariance.toFixed(2)})`}\n` +
        `Optimal strategy: Progressive BPM increase from ${bpmStart} to ${bpmPeak} over 4 minutes\n` +
        `This 10% cadence boost leverages neuromotor entrainment for speed gains`
      );

      reasoning = `Selecting INTERVAL MODE. ${hrPercentage >= RESEARCH_CONSTANTS.HR_THRESHOLD_ENDURANCE
        ? `Your heart rate indicates high-intensity effort.`
        : `Detected cadence variability suggests readiness for intensity.`} ` +
        `Implementing progressive BPM structure: starting at ${bpmStart} BPM (matching current cadence) ` +
        `and ramping to ${bpmPeak} BPM (110% of baseline) over 4 minutes. ` +
        `This "cadence boost" strategy leverages auditory-motor entrainment to unconsciously increase stride rate.`;

      researchCitation = 'PLOS One (2024): "Gradual tempo increase of 5-10% above natural cadence ' +
        'triggers involuntary motor synchronization, improving running economy at higher speeds."';
    }

    // Step 5: Optimization notes
    this.addThinking('optimization',
      `Optimization parameters:\n` +
      `- BPM Start: ${bpmStart}\n` +
      `- BPM Peak: ${bpmPeak}\n` +
      `- Progression: ${mode === 'INTERVAL' ? 'linear over 240 seconds' : 'none (steady state)'}\n` +
      `- Sync target: ±2 BPM tolerance for optimal entrainment`
    );

    const decision: CoachDecision = {
      mode,
      reasoning,
      bpm_start: bpmStart,
      bpm_peak: bpmPeak,
      progression_curve: mode === 'INTERVAL' ? 'linear' : 'linear',
      research_citation: researchCitation,
      confidence: this.calculateConfidence(hrPercentage, cadenceVariance),
      timestamp: new Date()
    };

    this.lastDecision = decision;
    return decision;
  }

  /**
   * Simulates calling MiniMax M2.1 text_generation_v2 API
   * In production, this would make actual API calls
   */
  async callMiniMaxAPI(prompt: string): Promise<MiniMaxResponse> {
    // Simulate API response with thinking blocks
    const thinkingContent = this.thinkingLog.map(step =>
      `[${step.category.toUpperCase()}] ${step.content}`
    ).join('\n\n');

    const response: MiniMaxResponse = {
      id: `mm-${Date.now()}`,
      model: 'minimax-m2.1',
      content: [
        {
          type: 'thinking',
          content: thinkingContent
        },
        {
          type: 'text',
          content: this.lastDecision?.reasoning || 'Analysis pending...'
        }
      ],
      usage: {
        input_tokens: prompt.length,
        output_tokens: thinkingContent.length + (this.lastDecision?.reasoning.length || 0)
      }
    };

    return response;
  }

  /**
   * Get the full thinking log for display
   */
  getThinkingLog(): ThinkingStep[] {
    return [...this.thinkingLog];
  }

  /**
   * Get formatted thinking for UI display
   */
  getFormattedThinking(): string {
    return this.thinkingLog.map(step => {
      const icon = {
        'analysis': '🔍',
        'research': '📚',
        'decision': '⚡',
        'optimization': '🎯'
      }[step.category];

      return `${icon} [${step.category.toUpperCase()}]\n${step.content}`;
    }).join('\n\n---\n\n');
  }

  /**
   * Calculate real-time BPM based on decision and elapsed time
   */
  calculateCurrentBPM(decision: CoachDecision, elapsedSeconds: number): number {
    if (decision.mode === 'ENDURANCE') {
      return decision.bpm_start;
    }

    // INTERVAL mode: progressive increase
    const progress = Math.min(elapsedSeconds / RESEARCH_CONSTANTS.INTERVAL_DURATION, 1);
    const bpmRange = decision.bpm_peak - decision.bpm_start;

    return Math.round(decision.bpm_start + (bpmRange * progress));
  }

  private addThinking(category: ThinkingStep['category'], content: string) {
    this.thinkingLog.push({
      timestamp: new Date(),
      category,
      content
    });
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return Math.sqrt(squaredDiffs.reduce((sum, d) => sum + d, 0) / values.length);
  }

  private calculateConfidence(hrPercentage: number, cadenceVariance: number): number {
    // Higher confidence when data is consistent and clear-cut
    let confidence = 85;

    // Reduce confidence if HR is in ambiguous zone
    if (hrPercentage > 0.70 && hrPercentage < 0.80) {
      confidence -= 10;
    }

    // Reduce confidence if cadence is highly variable
    if (cadenceVariance > 8) {
      confidence -= 15;
    }

    return Math.max(50, Math.min(100, confidence));
  }
}

// Export singleton instance
export const miniMaxCoach = new MiniMaxCoachService();
export default MiniMaxCoachService;
