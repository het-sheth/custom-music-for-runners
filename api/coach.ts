/**
 * /api/coach - MiniMax M2.1 Performance Coach Endpoint
 * Analyzes biometrics and returns performance mode decision
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_v2';

interface BiometricInput {
  cadence: number;
  heartRate: number;
  avgCadence: number;
  maxHR: number;
  recentData: { cadence: number; hr: number }[];
}

interface CoachResponse {
  mode: 'ENDURANCE' | 'INTERVAL';
  reasoning: string;
  bpmStart: number;
  bpmPeak: number;
  confidence: number;
  thinkingLog: string[];
}

// Research constants from PLOS One (2024)
const RESEARCH = {
  HR_THRESHOLD_ENDURANCE: 0.75,
  CADENCE_BOOST_MAX: 0.10,
};

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const input: BiometricInput = req.body;

    // Validate input
    if (!input.cadence || !input.heartRate || !input.maxHR) {
      return res.status(400).json({ error: 'Missing required biometric data' });
    }

    const apiKey = process.env.MINIMAX_API_KEY;

    // If no API key, use local analysis (mock)
    if (!apiKey) {
      const localResponse = performLocalAnalysis(input);
      return res.status(200).json(localResponse);
    }

    // Call MiniMax M2.1 API
    const prompt = buildCoachPrompt(input);

    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        messages: [
          {
            role: 'system',
            content: `You are an elite running performance coach using PLOS One (2024) Auditory-Motor Synchronization research. Analyze biometrics and decide between ENDURANCE mode (steady BPM matching cadence) or INTERVAL mode (progressive BPM increase to 110%). Always respond in JSON format.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      console.error('MiniMax API error:', await response.text());
      // Fallback to local analysis
      const localResponse = performLocalAnalysis(input);
      return res.status(200).json(localResponse);
    }

    const data = await response.json();
    const aiResponse = parseAIResponse(data, input);

    return res.status(200).json(aiResponse);

  } catch (error) {
    console.error('Coach API error:', error);
    // Fallback to local analysis on any error
    const localResponse = performLocalAnalysis(req.body);
    return res.status(200).json(localResponse);
  }
}

function buildCoachPrompt(input: BiometricInput): string {
  const hrPercentage = ((input.heartRate / input.maxHR) * 100).toFixed(1);

  return `
Analyze this runner's biometrics and determine optimal performance mode:

Current Biometrics:
- Cadence: ${input.cadence} SPM
- Heart Rate: ${input.heartRate} BPM (${hrPercentage}% of max ${input.maxHR})
- Historical Average Cadence: ${input.avgCadence} SPM

Recent 30-second data variance: ${calculateVariance(input.recentData?.map(d => d.cadence) || [])}

Based on PLOS One (2024) research:
- If HR < 75% max AND cadence stable → ENDURANCE mode (match BPM to cadence)
- If HR >= 75% max OR cadence variable → INTERVAL mode (progressive BPM to 110%)

Respond with JSON:
{
  "mode": "ENDURANCE" or "INTERVAL",
  "reasoning": "Brief explanation",
  "bpmStart": number,
  "bpmPeak": number,
  "confidence": 0-100
}`;
}

function calculateVariance(values: number[]): string {
  if (!values || values.length === 0) return 'N/A';
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = Math.sqrt(
    values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  );
  return variance.toFixed(2);
}

function performLocalAnalysis(input: BiometricInput): CoachResponse {
  const hrPercentage = input.heartRate / input.maxHR;
  const recentCadences = input.recentData?.map(d => d.cadence) || [input.cadence];
  const avgCadence = recentCadences.reduce((a, b) => a + b, 0) / recentCadences.length;
  const variance = parseFloat(calculateVariance(recentCadences)) || 0;

  const isEndurance = hrPercentage < RESEARCH.HR_THRESHOLD_ENDURANCE && variance < 5;

  if (isEndurance) {
    return {
      mode: 'ENDURANCE',
      reasoning: `HR at ${(hrPercentage * 100).toFixed(1)}% of max (below 75% threshold). Cadence stable. Matching BPM to cadence for 5-7% O2 reduction.`,
      bpmStart: Math.round(avgCadence),
      bpmPeak: Math.round(avgCadence),
      confidence: 85,
      thinkingLog: [
        `[ANALYSIS] HR: ${input.heartRate}/${input.maxHR} = ${(hrPercentage * 100).toFixed(1)}%`,
        `[ANALYSIS] Cadence variance: ${variance.toFixed(2)} (stable)`,
        `[RESEARCH] PLOS One (2024): Exact BPM matching reduces O2 consumption 5-7%`,
        `[DECISION] ENDURANCE MODE - Steady BPM at ${Math.round(avgCadence)}`,
      ],
    };
  } else {
    const bpmPeak = Math.round(avgCadence * (1 + RESEARCH.CADENCE_BOOST_MAX));
    return {
      mode: 'INTERVAL',
      reasoning: `${hrPercentage >= RESEARCH.HR_THRESHOLD_ENDURANCE ? 'Elevated HR' : 'Cadence variability'} detected. Progressive BPM ${Math.round(avgCadence)} → ${bpmPeak} for motor entrainment.`,
      bpmStart: Math.round(avgCadence),
      bpmPeak,
      confidence: 80,
      thinkingLog: [
        `[ANALYSIS] HR: ${input.heartRate}/${input.maxHR} = ${(hrPercentage * 100).toFixed(1)}%`,
        `[ANALYSIS] Cadence variance: ${variance.toFixed(2)} (${variance >= 5 ? 'variable' : 'stable'})`,
        `[RESEARCH] PLOS One (2024): 10% tempo boost triggers involuntary cadence increase`,
        `[DECISION] INTERVAL MODE - Progressive ${Math.round(avgCadence)} → ${bpmPeak} BPM`,
      ],
    };
  }
}

function parseAIResponse(data: any, input: BiometricInput): CoachResponse {
  try {
    const content = data.choices?.[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        mode: parsed.mode || 'ENDURANCE',
        reasoning: parsed.reasoning || 'AI analysis complete',
        bpmStart: parsed.bpmStart || input.cadence,
        bpmPeak: parsed.bpmPeak || input.cadence,
        confidence: parsed.confidence || 75,
        thinkingLog: [
          '[AI] MiniMax M2.1 analysis complete',
          `[DECISION] ${parsed.mode} MODE selected`,
        ],
      };
    }
  } catch (e) {
    console.error('Failed to parse AI response:', e);
  }

  // Fallback
  return performLocalAnalysis(input);
}
