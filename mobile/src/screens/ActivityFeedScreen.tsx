import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';
import { useActivities, useActivityStore } from '../store/useActivityStore';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { Activity } from '../types';
import Card from '../components/common/Card';

// Sample CSV data embedded for demo
const SAMPLE_CSV = `Activity Type,Date,Favorite,Title,Distance,Calories,Time,Avg HR,Max HR,Aerobic TE,Avg Run Cadence,Max Run Cadence,Avg Pace,Best Pace,Total Ascent,Total Descent,Avg Stride Length,Avg Vertical Ratio,Avg Vertical Oscillation,Avg Ground Contact Time,Avg GAP,Normalized Power® (NP®),Training Stress Score®,Avg Power,Max Power,Steps,Body Battery Drain,Min Temp,Decompression,Best Lap Time,Number of Laps,Max Temp,Moving Time,Elapsed Time,Min Elevation,Max Elevation
Running,2026-01-12 17:07:13,false,"Running","3.13","389","00:33:51","179","212","5.0","140","228","10:48","5:28","3","--","1.06","8.2","8.7","278","--","254","0.0","222","459","4,754","-16","71.6","No","00:00:38.2","13","80.6","00:32:59","00:33:51","1,178","1,184"
Running,2026-01-06 16:24:21,false,"Running","1.01","101","00:09:47.0","161","191","2.9","142","167","9:39","6:57","--","3","1.16","7.9","9.3","263","--","288","0.0","252","393","1,408","-2","71.6","No","00:00:56.3","5","78.8","00:09:22","00:09:47.0","1,390","1,396"
Running,2025-12-29 09:53:20,false,"State College Running","3.10","342","00:30:52","182","204","5.0","142","233","9:57","4:56","115","141","1.12","8.4","9.4","277","9:46","283","0.0","256","514","4,438","-22","59.0","No","00:01:02.0","4","71.6","00:29:57","00:31:13","1,045","1,142"
Treadmill Running,2025-12-27 14:49:48,false,"Treadmill Running","2.09","302","00:28:47","179","208","5.0","127","240","13:46","5:19","--","--","0.98","9.5","8.7","291","--","228","0.0","175","471","3,998","-19","78.8","No","00:13:43","2","86.0","00:23:22","00:29:17","--","--"
Running,2025-12-07 07:38:15,false,"State College Running","3.12","361","00:33:13","183","202","5.0","142","238","10:38","6:27","75","82","1.04","8.6","9.0","282","10:33","267","0.0","237","444","4,792","-18","53.6","No","00:01:16.0","4","68.0","00:32:47","00:33:13","1,048","1,126"
Running,2025-11-17 15:20:17,false,"Running","2.29","246","00:26:02","165","201","3.2","134","169","11:23","6:59","3","16","1.02","8.3","8.5","271","--","272","0.0","211","387","3,512","-7","71.6","No","00:00:01.4","7","77.0","00:25:15","00:26:02","1,178","1,193"
Running,2025-11-12 15:50:05,false,"State College Running","2.71","323","00:31:30","176","208","3.9","135","171","11:38","7:21","233","223","1.00","9.0","9.0","294","11:15","270","0.0","232","420","4,364","-8","62.6","No","00:08:16.4","3","73.4","00:30:18","00:31:30","1,049","1,167"
Running,2025-11-09 17:08:04,false,"Patton Running","3.27","382","00:36:48","181","206","4.9","142","163","11:15","7:26","217","213","1.02","9.4","9.3","299","11:08","265","0.0","242","376","5,256","-12","69.8","No","00:01:00.2","5","80.6","00:35:51","00:36:48","1,119","1,225"
Running,2025-11-08 08:06:18,false,"State College Running","3.33","362","00:44:42","157","201","4.1","132","159","13:25","8:30","125","135","0.89","8.9","7.9","297","13:23","228","0.0","184","347","5,922","-13","69.8","No","00:01:22.5","5","78.8","00:44:22","00:44:42","1,070","1,192"
Running,2025-11-03 07:55:28,false,"State College Running","2.35","268","00:36:27","153","196","4.2","105","162","15:31","8:04","164","102","0.97","8.9","8.7","291","14:56","245","0.0","169","425","3,944","-10","62.6","No","00:04:21.9","4","82.4","00:28:03","00:36:27","1,124","1,237"`;

export default function ActivityFeedScreen() {
  const activities = useActivities();
  const { importActivities } = useActivityStore();
  const { analyzeActivities } = useAnalysisStore();

  useEffect(() => {
    // Auto-import sample data on first load
    if (activities.length === 0) {
      importActivities(SAMPLE_CSV);
      setTimeout(() => analyzeActivities(), 100);
    }
  }, []);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return `${hours}:${remainingMins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const renderActivity = ({ item }: { item: Activity }) => (
    <TouchableOpacity activeOpacity={0.7}>
      <Card style={styles.activityCard}>
        <View style={styles.activityHeader}>
          <View style={styles.activityIcon}>
            <Text style={styles.activityEmoji}>
              {item.type === 'Treadmill Running' ? '🏃‍♂️' : '🏃'}
            </Text>
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityTitle}>{item.title}</Text>
            <Text style={styles.activityDate}>{formatDate(item.date)}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{item.distance.toFixed(2)}</Text>
            <Text style={styles.statLabel}>km</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{item.avgPace}</Text>
            <Text style={styles.statLabel}>/km</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatDuration(item.duration)}</Text>
            <Text style={styles.statLabel}>time</Text>
          </View>
          {item.avgHR > 0 && (
            <View style={styles.stat}>
              <Text style={styles.statValue}>{item.avgHR}</Text>
              <Text style={styles.statLabel}>bpm</Text>
            </View>
          )}
        </View>

        {item.avgCadence > 0 && (
          <View style={styles.cadenceRow}>
            <Text style={styles.cadenceLabel}>Cadence</Text>
            <Text style={styles.cadenceValue}>{item.avgCadence} spm</Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Activities</Text>
        <Text style={styles.headerSubtitle}>
          {activities.length} runs imported
        </Text>
      </View>

      <FlatList
        data={activities}
        renderItem={renderActivity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🏃</Text>
            <Text style={styles.emptyTitle}>No activities yet</Text>
            <Text style={styles.emptyText}>
              Import your running data to get started
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  activityCard: {
    marginBottom: spacing.md,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  activityEmoji: {
    fontSize: 24,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
  },
  activityDate: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  cadenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  cadenceLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  cadenceValue: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['5xl'],
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.xl,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
