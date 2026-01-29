/**
 * BiometricPanel.tsx
 * Displays current runner biometrics with visual indicators
 */

import React from 'react';
import { Heart, Footprints, Timer, Gauge, Activity, Zap } from 'lucide-react';
import { useCurrentBiometrics, useStrideSyncStore } from '../store/useStrideSyncStore';

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit: string;
  color: string;
  pulse?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  label,
  value,
  unit,
  color,
  pulse = false
}) => (
  <div className={`bg-stride-dark/50 rounded-xl p-4 border border-${color}/20`}>
    <div className="flex items-center justify-between mb-2">
      <span className="text-stride-accent-dim text-xs font-mono uppercase tracking-wider">
        {label}
      </span>
      <div className={`text-${color} ${pulse ? 'animate-pulse' : ''}`}>
        {icon}
      </div>
    </div>
    <div className="flex items-baseline gap-1">
      <span className={`text-3xl font-display font-bold text-${color}`}>
        {value}
      </span>
      <span className="text-stride-accent-dim text-sm font-mono">
        {unit}
      </span>
    </div>
  </div>
);

export const BiometricPanel: React.FC = () => {
  const currentBiometrics = useCurrentBiometrics();
  const runnerProfile = useStrideSyncStore((state) => state.runnerProfile);
  const elapsedSeconds = useStrideSyncStore((state) => state.elapsedSeconds);

  // Format elapsed time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate HR zone
  const getHRZone = () => {
    if (!currentBiometrics || !runnerProfile) return { zone: '--', color: 'stride-accent-dim' };

    const hrPercent = (currentBiometrics.heart_rate / runnerProfile.max_hr) * 100;

    if (hrPercent < 60) return { zone: 'Z1', color: 'gray-400' };
    if (hrPercent < 70) return { zone: 'Z2', color: 'stride-energy' };
    if (hrPercent < 80) return { zone: 'Z3', color: 'stride-accent' };
    if (hrPercent < 90) return { zone: 'Z4', color: 'stride-warning' };
    return { zone: 'Z5', color: 'stride-pulse' };
  };

  const hrZone = getHRZone();

  return (
    <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider flex items-center gap-2">
            <Activity className="w-5 h-5 text-stride-accent" />
            LIVE BIOMETRICS
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            {runnerProfile?.user || 'Unknown Runner'} • Garmin Connect
          </p>
        </div>

        {/* Session Timer */}
        <div className="text-right">
          <p className="text-stride-accent-dim text-xs font-mono uppercase">Session Time</p>
          <p className="text-stride-accent text-2xl font-display font-bold">
            {formatTime(elapsedSeconds)}
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<Footprints className="w-5 h-5" />}
          label="Cadence"
          value={currentBiometrics?.cadence || '--'}
          unit="SPM"
          color="stride-accent"
        />

        <MetricCard
          icon={<Heart className="w-5 h-5" />}
          label="Heart Rate"
          value={currentBiometrics?.heart_rate || '--'}
          unit="BPM"
          color="stride-pulse"
          pulse
        />

        <MetricCard
          icon={<Gauge className="w-5 h-5" />}
          label="Pace"
          value={currentBiometrics?.pace || '--'}
          unit=""
          color="stride-energy"
        />

        <MetricCard
          icon={<Timer className="w-5 h-5" />}
          label="Distance"
          value={currentBiometrics?.distance ? (currentBiometrics.distance / 1000).toFixed(2) : '--'}
          unit="km"
          color="stride-warning"
        />
      </div>

      {/* HR Zone Indicator */}
      <div className="mt-6 pt-4 border-t border-stride-accent/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 text-${hrZone.color}`} />
            <span className="text-stride-accent-dim text-sm font-mono">HR Zone</span>
          </div>
          <div className="flex items-center gap-2">
            {['Z1', 'Z2', 'Z3', 'Z4', 'Z5'].map((zone) => (
              <div
                key={zone}
                className={`w-8 h-2 rounded-full transition-all duration-300 ${zone === hrZone.zone
                    ? `bg-${hrZone.color} shadow-lg shadow-${hrZone.color}/50`
                    : 'bg-stride-dark'
                  }`}
              />
            ))}
            <span className={`text-${hrZone.color} font-display font-bold ml-2`}>
              {hrZone.zone}
            </span>
          </div>
        </div>

        {/* HR Percentage Bar */}
        {currentBiometrics && runnerProfile && (
          <div className="mt-3">
            <div className="flex justify-between text-xs font-mono text-stride-accent-dim mb-1">
              <span>0%</span>
              <span>{Math.round((currentBiometrics.heart_rate / runnerProfile.max_hr) * 100)}% of Max HR</span>
              <span>100%</span>
            </div>
            <div className="h-2 bg-stride-dark rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r from-stride-energy via-stride-warning to-stride-pulse transition-all duration-300`}
                style={{
                  width: `${Math.min(100, (currentBiometrics.heart_rate / runnerProfile.max_hr) * 100)}%`
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiometricPanel;
