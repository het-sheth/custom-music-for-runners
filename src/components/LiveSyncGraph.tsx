/**
 * LiveSyncGraph.tsx
 * Real-time dual-axis line chart showing cadence vs music BPM synchronization
 * Uses Recharts for high-performance rendering
 */

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useLiveData, useCurrentBPM, useSyncScore } from '../store/useStrideSyncStore';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-stride-darker/95 border border-stride-accent/30 rounded-lg p-3 shadow-lg backdrop-blur-sm">
        <p className="text-stride-accent font-mono text-sm mb-2">
          Time: {label}s
        </p>
        {payload.map((entry, index) => (
          <p
            key={index}
            className="font-mono text-sm"
            style={{ color: entry.color }}
          >
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const LiveSyncGraph: React.FC = () => {
  const liveData = useLiveData();
  const currentBPM = useCurrentBPM();
  const syncScore = useSyncScore();

  // Calculate sync status color
  const getSyncStatusColor = () => {
    if (syncScore >= 90) return 'text-stride-energy';
    if (syncScore >= 70) return 'text-stride-accent';
    if (syncScore >= 50) return 'text-stride-warning';
    return 'text-stride-pulse';
  };

  const getSyncStatusText = () => {
    if (syncScore >= 90) return 'PERFECT SYNC';
    if (syncScore >= 70) return 'GOOD SYNC';
    if (syncScore >= 50) return 'ADJUSTING';
    return 'OUT OF SYNC';
  };

  return (
    <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider">
            LIVE SYNC GRAPH
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            Cadence vs Music BPM Real-Time Analysis
          </p>
        </div>

        {/* Sync Status Indicator */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className={`font-display font-bold text-lg ${getSyncStatusColor()}`}>
              {getSyncStatusText()}
            </p>
            <p className="text-stride-accent-dim text-sm font-mono">
              Score: {syncScore}%
            </p>
          </div>
          <div
            className={`w-4 h-4 rounded-full ${syncScore >= 70 ? 'bg-stride-energy' : 'bg-stride-warning'} animate-pulse`}
          />
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={liveData}
            margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1a1a2e"
              vertical={false}
            />

            {/* X-Axis: Time in seconds */}
            <XAxis
              dataKey="time"
              stroke="#00a0aa"
              tick={{ fill: '#00a0aa', fontSize: 12 }}
              tickLine={{ stroke: '#00a0aa' }}
              label={{
                value: 'Time (s)',
                position: 'insideBottom',
                offset: -5,
                fill: '#00a0aa',
                fontSize: 12
              }}
            />

            {/* Y-Axis 1: Cadence (SPM) */}
            <YAxis
              yAxisId="cadence"
              orientation="left"
              domain={[140, 200]}
              stroke="#00f0ff"
              tick={{ fill: '#00f0ff', fontSize: 12 }}
              tickLine={{ stroke: '#00f0ff' }}
              label={{
                value: 'Cadence (SPM)',
                angle: -90,
                position: 'insideLeft',
                fill: '#00f0ff',
                fontSize: 12
              }}
            />

            {/* Y-Axis 2: Music BPM */}
            <YAxis
              yAxisId="bpm"
              orientation="right"
              domain={[140, 200]}
              stroke="#ff3366"
              tick={{ fill: '#ff3366', fontSize: 12 }}
              tickLine={{ stroke: '#ff3366' }}
              label={{
                value: 'Music BPM',
                angle: 90,
                position: 'insideRight',
                fill: '#ff3366',
                fontSize: 12
              }}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span className="font-mono text-sm">{value}</span>
              )}
            />

            {/* Reference line at current BPM */}
            {currentBPM > 0 && (
              <ReferenceLine
                yAxisId="bpm"
                y={currentBPM}
                stroke="#ff3366"
                strokeDasharray="5 5"
                strokeOpacity={0.5}
              />
            )}

            {/* Cadence Line */}
            <Line
              yAxisId="cadence"
              type="monotone"
              dataKey="cadence"
              name="Cadence"
              stroke="#00f0ff"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#00f0ff' }}
              isAnimationActive={false}
            />

            {/* Music BPM Line */}
            <Line
              yAxisId="bpm"
              type="monotone"
              dataKey="musicBpm"
              name="Music BPM"
              stroke="#ff3366"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#ff3366' }}
              isAnimationActive={false}
            />

            {/* Heart Rate (subtle) */}
            <Line
              yAxisId="cadence"
              type="monotone"
              dataKey="heartRate"
              name="Heart Rate"
              stroke="#ffaa00"
              strokeWidth={1}
              strokeOpacity={0.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend Labels */}
      <div className="flex justify-center gap-8 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-stride-accent" />
          <span className="text-stride-accent text-sm font-mono">Cadence (SPM)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-stride-pulse" />
          <span className="text-stride-pulse text-sm font-mono">Music BPM</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-stride-warning opacity-50" />
          <span className="text-stride-warning/50 text-sm font-mono">Heart Rate</span>
        </div>
      </div>
    </div>
  );
};

export default LiveSyncGraph;
