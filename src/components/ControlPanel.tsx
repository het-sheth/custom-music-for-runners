/**
 * ControlPanel.tsx
 * Session controls and music generation settings
 */

import React from 'react';
import { Play, Square, RefreshCw, Music, Settings, Sparkles } from 'lucide-react';
import { useStrideSyncStore } from '../store/useStrideSyncStore';
import { musicGenerator } from '../services/MusicGeneratorService';

interface ControlPanelProps {
  onStart: () => void;
  onStop: () => void;
  onAnalyze: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onStart,
  onStop,
  onAnalyze
}) => {
  const isRunning = useStrideSyncStore((state) => state.isRunning);
  const isAnalyzing = useStrideSyncStore((state) => state.isAnalyzing);
  const isGeneratingMusic = useStrideSyncStore((state) => state.isGeneratingMusic);
  const selectedGenre = useStrideSyncStore((state) => state.selectedGenre);
  const setSelectedGenre = useStrideSyncStore((state) => state.setSelectedGenre);
  const coachDecision = useStrideSyncStore((state) => state.coachDecision);
  const constitution = useStrideSyncStore((state) => state.constitution);

  const genres = musicGenerator.getAvailableGenres();

  return (
    <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider flex items-center gap-2">
            <Settings className="w-5 h-5 text-stride-accent" />
            COMMAND CENTER
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            Session & Music Controls
          </p>
        </div>
      </div>

      {/* Main Control Buttons */}
      <div className="flex gap-4 mb-6">
        {!isRunning ? (
          <button
            onClick={onStart}
            className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-xl
                       bg-gradient-to-r from-stride-energy to-stride-accent
                       hover:shadow-lg hover:shadow-stride-energy/30
                       transition-all duration-300 group"
          >
            <Play className="w-6 h-6 text-stride-dark group-hover:scale-110 transition-transform" />
            <span className="font-display font-bold text-stride-dark text-lg tracking-wider">
              START SESSION
            </span>
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-xl
                       bg-gradient-to-r from-stride-pulse to-red-600
                       hover:shadow-lg hover:shadow-stride-pulse/30
                       transition-all duration-300 group"
          >
            <Square className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            <span className="font-display font-bold text-white text-lg tracking-wider">
              STOP SESSION
            </span>
          </button>
        )}

        <button
          onClick={onAnalyze}
          disabled={!isRunning || isAnalyzing}
          className={`flex items-center justify-center gap-2 py-4 px-6 rounded-xl border-2
                      transition-all duration-300 group
                      ${isRunning && !isAnalyzing
              ? 'border-stride-accent text-stride-accent hover:bg-stride-accent/10'
              : 'border-stride-accent/30 text-stride-accent/30 cursor-not-allowed'
            }`}
        >
          <RefreshCw className={`w-5 h-5 ${isAnalyzing ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          <span className="font-display font-bold tracking-wider">
            {isAnalyzing ? 'ANALYZING...' : 'RE-ANALYZE'}
          </span>
        </button>
      </div>

      {/* Genre Selection */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-stride-accent-dim text-sm font-mono uppercase mb-3">
          <Music className="w-4 h-4" />
          Music Genre
        </label>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {genres.map((genre) => (
            <button
              key={genre.key}
              onClick={() => setSelectedGenre(genre.key)}
              className={`p-3 rounded-lg border text-left transition-all duration-200
                         ${selectedGenre === genre.key
                  ? 'border-stride-accent bg-stride-accent/10 text-stride-accent'
                  : 'border-stride-accent/20 text-stride-accent-dim hover:border-stride-accent/50'
                }`}
            >
              <p className="font-mono text-sm font-bold">{genre.name}</p>
              <p className="text-xs opacity-60 mt-1 line-clamp-1">{genre.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Music Generation Status */}
      {isGeneratingMusic && (
        <div className="mb-6 p-4 rounded-xl bg-stride-dark/50 border border-stride-accent/30">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-stride-accent animate-pulse" />
            <div>
              <p className="text-stride-accent font-display font-bold">GENERATING MUSIC</p>
              <p className="text-stride-accent-dim text-sm font-mono">
                Sending to MiniMax Music-2.5 API...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Constitution Display */}
      {constitution && (
        <div className="p-4 rounded-xl bg-stride-dark/50 border border-stride-accent/20">
          <p className="text-stride-accent-dim text-xs font-mono uppercase mb-3 flex items-center gap-2">
            <Sparkles className="w-3 h-3" />
            Performance Constitution
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-stride-accent-dim text-xs font-mono">BPM Range</p>
              <p className="text-white font-display font-bold">
                {constitution.BPM_START} → {constitution.BPM_PEAK}
              </p>
            </div>
            <div>
              <p className="text-stride-accent-dim text-xs font-mono">Genre</p>
              <p className="text-white font-display font-bold text-sm">
                {constitution.GENRE}
              </p>
            </div>
            <div>
              <p className="text-stride-accent-dim text-xs font-mono">Energy Profile</p>
              <p className="text-stride-energy font-display font-bold uppercase">
                {constitution.ENERGY_PROFILE}
              </p>
            </div>
            <div>
              <p className="text-stride-accent-dim text-xs font-mono">Duration</p>
              <p className="text-white font-display font-bold">
                {constitution.DURATION_SECONDS / 60} min
              </p>
            </div>
          </div>

          {/* Instrumentation */}
          <div className="mt-3 pt-3 border-t border-stride-accent/10">
            <p className="text-stride-accent-dim text-xs font-mono mb-2">Instrumentation</p>
            <div className="flex flex-wrap gap-2">
              {constitution.INSTRUMENTATION_HINTS.map((hint, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded-full bg-stride-accent/10 text-stride-accent text-xs font-mono"
                >
                  {hint}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode Indicator */}
      {coachDecision && (
        <div className={`mt-4 p-4 rounded-xl border-2 ${coachDecision.mode === 'ENDURANCE'
            ? 'border-stride-accent bg-stride-accent/5'
            : 'border-stride-pulse bg-stride-pulse/5'
          }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`font-display font-bold text-lg ${coachDecision.mode === 'ENDURANCE' ? 'text-stride-accent' : 'text-stride-pulse'
                }`}>
                {coachDecision.mode} MODE
              </p>
              <p className="text-stride-accent-dim text-sm font-mono">
                {coachDecision.mode === 'ENDURANCE'
                  ? 'Steady BPM for metabolic efficiency'
                  : 'Progressive BPM for cadence boost'}
              </p>
            </div>
            <div className={`text-3xl font-display font-bold ${coachDecision.mode === 'ENDURANCE' ? 'text-stride-accent' : 'text-stride-pulse'
              }`}>
              {coachDecision.confidence}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
