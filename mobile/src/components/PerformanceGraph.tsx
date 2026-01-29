/**
 * PerformanceGraph.tsx
 * Real-time dual-line chart visualizing Sync between
 * Garmin cadence and Generated Music BPM
 */

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, typography, spacing, borderRadius } from '../theme';
import { DataPoint, getSyncStatus } from '../types';
import { useChartData, useSyncScore, useCurrentBPM } from '../store/useStrideSyncStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - spacing['2xl'] * 2;
const CHART_HEIGHT = 180;
const CHART_PADDING = { top: 20, right: 10, bottom: 30, left: 40 };

interface PerformanceGraphProps {
  data?: DataPoint[];
}

export const PerformanceGraph: React.FC<PerformanceGraphProps> = ({ data: propData }) => {
  const storeData = useChartData();
  const syncScore = useSyncScore();
  const currentBPM = useCurrentBPM();

  const data = propData || storeData;

  // Calculate chart dimensions
  const chartInnerWidth = CHART_WIDTH - CHART_PADDING.left - CHART_PADDING.right;
  const chartInnerHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;

  // Generate path data
  const { cadencePath, bpmPath, yMin, yMax } = useMemo(() => {
    if (data.length < 2) {
      return { cadencePath: '', bpmPath: '', yMin: 140, yMax: 200 };
    }

    // Find min/max for Y scale
    const allValues = data.flatMap(d => [d.cadence, d.musicBpm]).filter(v => v > 0);
    const dataMin = Math.min(...allValues);
    const dataMax = Math.max(...allValues);
    const padding = (dataMax - dataMin) * 0.1 || 10;
    const yMin = Math.floor(dataMin - padding);
    const yMax = Math.ceil(dataMax + padding);

    const xScale = chartInnerWidth / (data.length - 1);
    const yScale = chartInnerHeight / (yMax - yMin);

    // Generate SVG paths
    const toX = (i: number) => CHART_PADDING.left + i * xScale;
    const toY = (value: number) => CHART_PADDING.top + chartInnerHeight - (value - yMin) * yScale;

    let cadencePath = '';
    let bpmPath = '';

    data.forEach((point, i) => {
      const x = toX(i);
      const cadenceY = toY(point.cadence);
      const bpmY = toY(point.musicBpm || point.cadence);

      if (i === 0) {
        cadencePath = `M ${x} ${cadenceY}`;
        bpmPath = `M ${x} ${bpmY}`;
      } else {
        cadencePath += ` L ${x} ${cadenceY}`;
        bpmPath += ` L ${x} ${bpmY}`;
      }
    });

    return { cadencePath, bpmPath, yMin, yMax };
  }, [data, chartInnerWidth, chartInnerHeight]);

  // Sync status
  const syncStatus = getSyncStatus(syncScore);
  const syncColor = {
    perfect: colors.sync,
    good: colors.accent,
    adjusting: colors.warning,
    outOfSync: colors.alert,
  }[syncStatus];

  const syncLabel = {
    perfect: 'PERFECT SYNC',
    good: 'GOOD SYNC',
    adjusting: 'ADJUSTING',
    outOfSync: 'OUT OF SYNC',
  }[syncStatus];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>LIVE SYNC</Text>
          <Text style={styles.subtitle}>Cadence vs Music BPM</Text>
        </View>
        <View style={styles.syncStatus}>
          <View style={[styles.syncDot, { backgroundColor: syncColor }]} />
          <Text style={[styles.syncLabel, { color: syncColor }]}>{syncLabel}</Text>
          <Text style={styles.syncScore}>{syncScore}%</Text>
        </View>
      </View>

      {/* Chart */}
      <View style={styles.chartContainer}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          <Defs>
            <LinearGradient id="cadenceGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.accent} stopOpacity="0.3" />
              <Stop offset="1" stopColor={colors.accent} stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <Line
              key={i}
              x1={CHART_PADDING.left}
              y1={CHART_PADDING.top + chartInnerHeight * ratio}
              x2={CHART_WIDTH - CHART_PADDING.right}
              y2={CHART_PADDING.top + chartInnerHeight * ratio}
              stroke={colors.borderSubtle}
              strokeWidth={1}
              strokeDasharray="4,4"
            />
          ))}

          {/* Cadence line */}
          {cadencePath && (
            <Path
              d={cadencePath}
              stroke={colors.accent}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* BPM line */}
          {bpmPath && (
            <Path
              d={bpmPath}
              stroke={colors.alert}
              strokeWidth={2.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Current point indicators */}
          {data.length > 0 && (
            <>
              <Circle
                cx={CHART_WIDTH - CHART_PADDING.right}
                cy={CHART_PADDING.top + chartInnerHeight - (data[data.length - 1].cadence - yMin) * (chartInnerHeight / (yMax - yMin))}
                r={5}
                fill={colors.accent}
              />
              <Circle
                cx={CHART_WIDTH - CHART_PADDING.right}
                cy={CHART_PADDING.top + chartInnerHeight - ((data[data.length - 1].musicBpm || data[data.length - 1].cadence) - yMin) * (chartInnerHeight / (yMax - yMin))}
                r={5}
                fill={colors.alert}
              />
            </>
          )}
        </Svg>

        {/* Y-axis labels */}
        <View style={styles.yAxisLabels}>
          <Text style={styles.axisLabel}>{yMax}</Text>
          <Text style={styles.axisLabel}>{Math.round((yMax + yMin) / 2)}</Text>
          <Text style={styles.axisLabel}>{yMin}</Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={styles.legendText}>Cadence (SPM)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.alert }]} />
          <Text style={styles.legendText}>Music BPM</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  syncStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  syncLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
  },
  syncScore: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  chartContainer: {
    position: 'relative',
  },
  yAxisLabels: {
    position: 'absolute',
    left: 0,
    top: CHART_PADDING.top,
    height: CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom,
    justifyContent: 'space-between',
    width: CHART_PADDING.left - 5,
    alignItems: 'flex-end',
    paddingRight: 5,
  },
  axisLabel: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    marginTop: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
});

export default PerformanceGraph;
