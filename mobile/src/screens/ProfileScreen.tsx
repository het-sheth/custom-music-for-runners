import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';
import { useAnalysis } from '../store/useAnalysisStore';
import { useActivities } from '../store/useActivityStore';
import { usePlaylists } from '../store/usePlaylistStore';
import Card from '../components/common/Card';

export default function ProfileScreen() {
  const analysis = useAnalysis();
  const activities = useActivities();
  const playlists = usePlaylists();

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getFitnessEmoji = (level: string): string => {
    switch (level) {
      case 'elite': return '🏆';
      case 'advanced': return '💪';
      case 'intermediate': return '🏃';
      default: return '🌱';
    }
  };

  const getTrendEmoji = (trend: string): string => {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '➡️';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🏃</Text>
          </View>
          <Text style={styles.username}>Runner Profile</Text>
          <Text style={styles.subtitle}>
            Based on {activities.length} imported activities
          </Text>
        </View>

        {analysis ? (
          <>
            {/* Fitness Level Card */}
            <Card style={styles.fitnessCard}>
              <Text style={styles.fitnessEmoji}>
                {getFitnessEmoji(analysis.fitnessLevel)}
              </Text>
              <Text style={styles.fitnessLevel}>
                {analysis.fitnessLevel.charAt(0).toUpperCase() + analysis.fitnessLevel.slice(1)}
              </Text>
              <Text style={styles.fitnessSubtext}>Fitness Level</Text>
            </Card>

            {/* Stats Overview */}
            <Text style={styles.sectionTitle}>Running Stats</Text>
            <Card style={styles.statsCard}>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {analysis.totalDistance.toFixed(1)}
                  </Text>
                  <Text style={styles.statLabel}>Total km</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {formatDuration(analysis.totalDuration)}
                  </Text>
                  <Text style={styles.statLabel}>Total Time</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{analysis.totalActivities}</Text>
                  <Text style={styles.statLabel}>Runs</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{playlists.length}</Text>
                  <Text style={styles.statLabel}>Playlists</Text>
                </View>
              </View>
            </Card>

            {/* Averages */}
            <Text style={styles.sectionTitle}>Averages</Text>
            <Card style={styles.statsCard}>
              <View style={styles.avgRow}>
                <View style={styles.avgItem}>
                  <Text style={styles.avgLabel}>Pace</Text>
                  <Text style={styles.avgValue}>{analysis.avgPace}/km</Text>
                </View>
                <View style={styles.avgDivider} />
                <View style={styles.avgItem}>
                  <Text style={styles.avgLabel}>Cadence</Text>
                  <Text style={styles.avgValue}>{Math.round(analysis.avgCadence)} spm</Text>
                </View>
              </View>
              <View style={styles.avgRow}>
                <View style={styles.avgItem}>
                  <Text style={styles.avgLabel}>Heart Rate</Text>
                  <Text style={styles.avgValue}>{Math.round(analysis.avgHeartRate)} bpm</Text>
                </View>
                <View style={styles.avgDivider} />
                <View style={styles.avgItem}>
                  <Text style={styles.avgLabel}>Distance</Text>
                  <Text style={styles.avgValue}>{analysis.avgDistance.toFixed(1)} km</Text>
                </View>
              </View>
            </Card>

            {/* Trend */}
            <Text style={styles.sectionTitle}>Recent Trend</Text>
            <Card style={styles.trendCard}>
              <View style={styles.trendRow}>
                <Text style={styles.trendEmoji}>
                  {getTrendEmoji(analysis.recentTrend)}
                </Text>
                <View style={styles.trendInfo}>
                  <Text style={styles.trendTitle}>
                    {analysis.recentTrend === 'improving' && 'Getting Faster!'}
                    {analysis.recentTrend === 'declining' && 'Need More Runs'}
                    {analysis.recentTrend === 'stable' && 'Consistent Performance'}
                  </Text>
                  <Text style={styles.trendSubtext}>
                    Based on your last few runs
                  </Text>
                </View>
              </View>
            </Card>

            {/* Optimal BPM */}
            <Text style={styles.sectionTitle}>Optimal Music BPM</Text>
            <Card style={styles.bpmCard}>
              <Text style={styles.bpmValue}>{analysis.preferredCadence}</Text>
              <Text style={styles.bpmLabel}>BPM</Text>
              <Text style={styles.bpmSubtext}>
                Based on your average cadence of {Math.round(analysis.avgCadence)} steps/min
              </Text>
            </Card>
          </>
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyTitle}>No data yet</Text>
            <Text style={styles.emptyText}>
              Your running stats will appear here once you import your activities
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    fontSize: 40,
  },
  username: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  fitnessCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  fitnessEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  fitnessLevel: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: colors.primary,
  },
  fitnessSubtext: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statsCard: {
    padding: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '50%',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  statValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  avgRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  avgItem: {
    flex: 1,
    alignItems: 'center',
  },
  avgDivider: {
    width: 1,
    backgroundColor: colors.borderSubtle,
  },
  avgLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  avgValue: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  trendCard: {
    padding: spacing.lg,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendEmoji: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  trendInfo: {
    flex: 1,
  },
  trendTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
  },
  trendSubtext: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  bpmCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  bpmValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['4xl'],
    color: colors.primary,
  },
  bpmLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
  },
  bpmSubtext: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
  },
  emptyText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
});
