/**
 * Dashboard.tsx
 * Main "Command Center" layout for StrideSync 2.1
 * Orchestrates all visualization components
 */

import React from 'react';
import { Activity, Cpu, Zap, Database } from 'lucide-react';
import { LiveSyncGraph } from './LiveSyncGraph';
import { VibeRadar } from './VibeRadar';
import { ResearchInsightPanel } from './ResearchInsightPanel';
import { BiometricPanel } from './BiometricPanel';
import { ControlPanel } from './ControlPanel';
import { useStrideSession } from '../hooks/useStrideSession';
import { useStrideSyncStore } from '../store/useStrideSyncStore';

export const Dashboard: React.FC = () => {
  const {
    isRunning,
    handleStart,
    handleStop,
    runAnalysis,
    garminStats,
  } = useStrideSession();

  const runnerProfile = useStrideSyncStore((state) => state.runnerProfile);

  return (
    <div className="min-h-screen bg-stride-dark">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, #00f0ff 1px, transparent 1px),
              linear-gradient(to bottom, #00f0ff 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-stride-accent/20 bg-stride-darker/80 backdrop-blur-sm">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-stride-accent to-stride-energy flex items-center justify-center">
                  <Activity className="w-7 h-7 text-stride-dark" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-stride-energy animate-pulse" />
              </div>
              <div>
                <h1 className="font-display font-black text-2xl text-white tracking-wider">
                  STRIDESYNC
                </h1>
                <p className="text-stride-accent text-sm font-mono">
                  v2.1 • Bio-Responsive Running
                </p>
              </div>
            </div>

            {/* Status Indicators */}
            <div className="flex items-center gap-6">
              {/* Garmin Data Badge */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stride-energy/30 bg-stride-energy/10">
                <Database className="w-4 h-4 text-stride-energy" />
                <span className="text-stride-energy text-sm font-mono">
                  Garmin Data
                </span>
                {garminStats && (
                  <span className="text-stride-energy/70 text-xs font-mono">
                    ({garminStats.totalActivities} runs)
                  </span>
                )}
              </div>

              {/* AI Status */}
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-stride-accent" />
                <span className="text-stride-accent-dim text-sm font-mono">MiniMax M2.1</span>
                <div className="w-2 h-2 rounded-full bg-stride-energy animate-pulse" />
              </div>

              {/* Session Status */}
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isRunning
                  ? 'bg-stride-energy/20 border border-stride-energy/30'
                  : 'bg-stride-accent/10 border border-stride-accent/20'
                }`}>
                <Zap className={`w-4 h-4 ${isRunning ? 'text-stride-energy' : 'text-stride-accent-dim'}`} />
                <span className={`text-sm font-mono ${isRunning ? 'text-stride-energy' : 'text-stride-accent-dim'}`}>
                  {isRunning ? 'SESSION ACTIVE' : 'READY'}
                </span>
              </div>

              {/* Runner Info */}
              {runnerProfile && (
                <div className="text-right">
                  <p className="text-white font-mono text-sm">{runnerProfile.user}</p>
                  <p className="text-stride-accent-dim text-xs font-mono">
                    {runnerProfile.avg_cadence} SPM avg • {runnerProfile.threshold_pace}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-[1800px] mx-auto p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column - Controls & Biometrics */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <ControlPanel
              onStart={handleStart}
              onStop={handleStop}
              onAnalyze={runAnalysis}
            />
            <BiometricPanel />
          </div>

          {/* Center Column - Visualizations */}
          <div className="col-span-12 lg:col-span-6 space-y-6">
            <LiveSyncGraph />
            <div className="grid grid-cols-2 gap-6">
              <VibeRadar />
              {/* Garmin Stats Panel */}
              <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm">
                <h3 className="text-lg font-display font-bold text-white tracking-wider mb-4 flex items-center gap-2">
                  <Database className="w-5 h-5 text-stride-energy" />
                  YOUR RUNNING STATS
                </h3>
                {garminStats ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
                        <p className="text-stride-accent-dim text-xs font-mono mb-1">Total Runs</p>
                        <p className="text-white font-display font-bold text-xl">
                          {garminStats.totalActivities}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
                        <p className="text-stride-accent-dim text-xs font-mono mb-1">Total Distance</p>
                        <p className="text-white font-display font-bold text-xl">
                          {garminStats.totalDistance.toFixed(1)} <span className="text-sm">km</span>
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-energy/20">
                      <p className="text-stride-energy text-xs font-mono uppercase mb-1">Avg Cadence</p>
                      <p className="text-stride-energy font-display font-bold text-2xl">
                        {garminStats.avgCadence} <span className="text-sm font-mono">SPM</span>
                      </p>
                      <p className="text-stride-accent-dim text-xs font-mono mt-1">
                        Range: {garminStats.cadenceRange.min} - {garminStats.cadenceRange.max} SPM
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-pulse/20">
                      <p className="text-stride-pulse text-xs font-mono uppercase mb-1">Heart Rate</p>
                      <p className="text-stride-pulse font-display font-bold text-2xl">
                        {garminStats.avgHR} <span className="text-sm font-mono">avg</span>
                        <span className="text-lg mx-2">/</span>
                        {garminStats.maxHR} <span className="text-sm font-mono">max</span>
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-stride-dark/50 border border-stride-accent/10">
                      <p className="text-stride-accent-dim text-xs font-mono mb-1">Avg Pace</p>
                      <p className="text-stride-accent font-display font-bold text-xl">
                        {garminStats.avgPace}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-stride-accent-dim">
                    <p className="font-mono">Loading Garmin data...</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - AI Insights */}
          <div className="col-span-12 lg:col-span-3">
            <ResearchInsightPanel />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-stride-accent/20 bg-stride-darker/80 backdrop-blur-sm mt-6">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-stride-accent-dim text-sm font-mono">
            <p>StrideSync 2.1 • Powered by MiniMax M2.1 & Music-2.5</p>
            <p>Research: PLOS One (2024) Auditory-Motor Synchronization Study</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
