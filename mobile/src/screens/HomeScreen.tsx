/**
 * HomeScreen.tsx
 * Main dashboard screen for StrideSync 2.1
 * Athletic-Performance design system implementation
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, borderRadius } from '../theme';
import {
  MetricCard,
  PerformanceGraph,
  CoachPanel,
  SessionButton,
} from '../components';
import { useStrideSession } from '../hooks/useStrideSession';
import {
  useCurrentBiometrics,
  useCurrentBPM,
  useSyncScore,
  useElapsedSeconds,
} from '../store/useStrideSyncStore';

export const HomeScreen: React.FC = () => {
  const {
    isRunning,
    handleStart,
    handleStop,
    runnerProfile,
  } = useStrideSession();

  const currentBiometrics = useCurrentBiometrics();
  const currentBPM = useCurrentBPM();
  const syncScore = useSyncScore();
  const elapsedSeconds = useElapsedSeconds();

  // Format elapsed time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>STRIDESYNC</Text>
            <Text style={styles.version}>v2.1 • Bio-Responsive</Text>
          </View>
          <View style={styles.headerRight}>
            {runnerProfile && (
              <Text style={styles.userName}>{runnerProfile.user}</Text>
            )}
            <View style={[
              styles.statusDot,
              { backgroundColor: isRunning ? colors.sync : colors.textMuted }
            ]} />
          </View>
        </View>

        {/* Session Timer */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerLabel}>SESSION TIME</Text>
          <Text style={styles.timerValue}>{formatTime(elapsedSeconds)}</Text>
        </View>

        {/* Primary Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricWrapper}>
            <MetricCard
              label="CADENCE"
              value={currentBiometrics?.cadence || '--'}
              unit="SPM"
              color={colors.accent}
              size="large"
            />
          </View>
          <View style={styles.metricWrapper}>
            <MetricCard
              label="MUSIC BPM"
              value={currentBPM || '--'}
              unit="BPM"
              color={colors.alert}
              size="large"
            />
          </View>
        </View>

        {/* Secondary Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricWrapperSmall}>
            <MetricCard
              label="HEART RATE"
              value={currentBiometrics?.heartRate || '--'}
              unit="BPM"
              color={colors.energy}
              size="small"
            />
          </View>
          <View style={styles.metricWrapperSmall}>
            <MetricCard
              label="SYNC SCORE"
              value={syncScore || '--'}
              unit="%"
              color={syncScore >= 70 ? colors.sync : colors.warning}
              size="small"
            />
          </View>
          <View style={styles.metricWrapperSmall}>
            <MetricCard
              label="PACE"
              value={currentBiometrics?.pace || '--:--'}
              color={colors.textSecondary}
              size="small"
            />
          </View>
        </View>

        {/* Performance Graph */}
        <View style={styles.graphContainer}>
          <PerformanceGraph />
        </View>

        {/* Session Button */}
        <View style={styles.buttonContainer}>
          <SessionButton
            isRunning={isRunning}
            onPress={isRunning ? handleStop : handleStart}
          />
        </View>

        {/* Coach Panel */}
        <View style={styles.coachContainer}>
          <CoachPanel maxHeight={220} />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by MiniMax M2.1 • PLOS One (2024)
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    marginBottom: spacing.lg,
  },
  logo: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: colors.textPrimary,
    letterSpacing: 3,
  },
  version: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.accent,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  userName: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  timerLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    letterSpacing: 2,
  },
  timerValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['3xl'],
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  metricWrapper: {
    flex: 1,
  },
  metricWrapperSmall: {
    flex: 1,
  },
  graphContainer: {
    marginVertical: spacing.lg,
  },
  buttonContainer: {
    marginVertical: spacing.lg,
    alignItems: 'center',
  },
  coachContainer: {
    marginTop: spacing.md,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
});

export default HomeScreen;
