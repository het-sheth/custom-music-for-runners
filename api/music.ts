/**
 * /api/music - MiniMax Music-2.5 Generation Endpoint
 * Generates performance-optimized running music
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

const MINIMAX_MUSIC_API_URL = 'https://api.minimax.chat/v1/music/generation';

interface MusicRequest {
  bpmStart: number;
  bpmPeak: number;
  genre: string;
  energyProfile: 'steady' | 'building';
  durationSeconds: number;
}

interface MusicResponse {
  trackId: string;
  status: 'generating' | 'ready' | 'failed';
  audioUrl?: string;
  prompt: string;
  estimatedDuration: number;
}

// Genre configurations
const GENRE_PROMPTS: Record<string, string> = {
  'high-impact-cinematic': 'Epic orchestral with driving electronic beats, brass hits, synth bass, triumphant and powerful',
  'electronic-drive': 'High-energy EDM with progressive builds, synth leads, 808 bass, hi-hats, energetic and relentless',
  'motivational-rock': 'Power rock with anthemic qualities, distorted guitars, driving drums, determined and fierce',
  'ambient-endurance': 'Steady atmospheric beats, ambient pads, minimal percussion, focused and meditative',
  'hip-hop-energy': 'Rhythmic hip-hop beats, trap drums, 808 bass, vocal chops, confident and powerful',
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
    const input: MusicRequest = req.body;

    // Validate input
    if (!input.bpmStart || !input.genre) {
      return res.status(400).json({ error: 'Missing required music parameters' });
    }

    const apiKey = process.env.MINIMAX_MUSIC_API_KEY;
    const prompt = buildMusicPrompt(input);
    const trackId = `track-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // If no API key, return mock response
    if (!apiKey) {
      return res.status(200).json({
        trackId,
        status: 'ready',
        audioUrl: null, // No actual audio without API
        prompt,
        estimatedDuration: input.durationSeconds || 240,
        mock: true,
        message: 'Music generation simulated (no API key configured)',
      });
    }

    // Call MiniMax Music-2.5 API
    const response = await fetch(MINIMAX_MUSIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'music-01',
        prompt: prompt,
        duration: Math.min(input.durationSeconds || 240, 300), // Max 5 min
        format: 'mp3',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MiniMax Music API error:', errorText);

      return res.status(200).json({
        trackId,
        status: 'failed',
        prompt,
        estimatedDuration: input.durationSeconds || 240,
        error: 'Music generation failed',
      });
    }

    const data = await response.json();

    return res.status(200).json({
      trackId: data.id || trackId,
      status: data.status || 'generating',
      audioUrl: data.audio_url || null,
      prompt,
      estimatedDuration: input.durationSeconds || 240,
    });

  } catch (error) {
    console.error('Music API error:', error);
    return res.status(500).json({ error: 'Music generation failed' });
  }
}

function buildMusicPrompt(input: MusicRequest): string {
  const genreDesc = GENRE_PROMPTS[input.genre] || GENRE_PROMPTS['electronic-drive'];

  const bpmInstruction = input.bpmStart === input.bpmPeak
    ? `Maintain exactly ${input.bpmStart} BPM throughout`
    : `Start at ${input.bpmStart} BPM, progressively increase to ${input.bpmPeak} BPM`;

  const energyInstruction = input.energyProfile === 'building'
    ? 'Energy builds gradually with increasing intensity'
    : 'Maintain consistent, sustainable energy throughout';

  return `
Generate a ${(input.durationSeconds || 240) / 60}-minute running track.

TEMPO (CRITICAL): ${bpmInstruction}. Beat must be precise for runner cadence sync.

GENRE: ${genreDesc}

ENERGY: ${energyInstruction}

REQUIREMENTS:
- Clear, prominent kick drum on every beat for cadence entrainment
- No sudden tempo changes or breaks
- Punchy low-end, clear rhythm
- Optimized for athletic performance
`.trim();
}
