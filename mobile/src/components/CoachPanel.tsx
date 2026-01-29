/**
 * CoachPanel.tsx
 * Monospaced logic feed at the bottom of the screen
 * Displays MiniMax M2.1 reasoning process
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';
import { CoachLogEntry } from '../types';
import { useCoachLog, useCoachDecision, useIsRunning } from '../store/useStrideSyncStore';

interface CoachPanelProps {
  maxHeight?: number;
}

const CATEGORY_CONFIG = {
  analysis: { icon: '>', color: colors.accent, label: 'ANALYSIS' },
  research: { icon: '#', color: colors.sync, label: 'RESEARCH' },
  decision: { icon: '!', color: colors.warning, label: 'DECISION' },
  optimization: { icon: '*', color: colors.alert, label: 'OPTIMIZE' },
};

export const CoachPanel: React.FC<CoachPanelProps> = ({ maxHeight = 200 }) => {
  const coachLog = useCoachLog();
  const coachDecision = useCoachDecision();
  const isRunning = useIsRunning();
  const scrollViewRef = useRef<ScrollView>(null);
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  // Blinking cursor animation
  useEffect(() => {
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(cursorOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    blink.start();
    return () => blink.stop();
  }, [cursorOpacity]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollViewRef.current && coachLog.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [coachLog]);

  const renderLogEntry = (entry: CoachLogEntry) => {
    const config = CATEGORY_CONFIG[entry.category];

    return (
      <View key={entry.id} style={styles.logEntry}>
        <View style={styles.logHeader}>
          <Text style={[styles.logIcon, { color: config.color }]}>{config.icon}</Text>
          <Text style={[styles.logCategory, { color: config.color }]}>
            [{config.label}]
          </Text>
          <Text style={styles.logTimestamp}>
            {entry.timestamp.toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </Text>
        </View>
        <Text style={styles.logContent}>{entry.content}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { maxHeight }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>MINIMAX M2.1</Text>
          <Text style={styles.subtitle}>Performance Coach</Text>
        </View>
        {coachDecision && (
          <View style={[
            styles.modeBadge,
            { borderColor: coachDecision.mode === 'ENDURANCE' ? colors.accent : colors.alert }
          ]}>
            <Text style={[
              styles.modeText,
              { color: coachDecision.mode === 'ENDURANCE' ? colors.accent : colors.alert }
            ]}>
              {coachDecision.mode}
            </Text>
          </View>
        )}
      </View>

      {/* Log Feed */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {coachLog.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {isRunning ? '> Analyzing biometrics...' : '> Awaiting session start...'}
            </Text>
            <Animated.Text style={[styles.cursor, { opacity: cursorOpacity }]}>
              _
            </Animated.Text>
          </View>
        ) : (
          <>
            {coachLog.map(renderLogEntry)}
            <Animated.Text style={[styles.cursor, { opacity: cursorOpacity }]}>
              _
            </Animated.Text>
          </>
        )}
      </ScrollView>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {isRunning ? 'LIVE' : 'IDLE'}
        </Text>
        {coachDecision && (
          <Text style={styles.confidenceText}>
            CONFIDENCE: {coachDecision.confidence}%
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  title: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    color: colors.accent,
    fontWeight: 'bold',
  },
  subtitle: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  modeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
  },
  modeText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  logEntry: {
    marginBottom: spacing.md,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  logIcon: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    marginRight: spacing.xs,
  },
  logCategory: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    fontWeight: 'bold',
    marginRight: spacing.sm,
  },
  logTimestamp: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
  logContent: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * 1.5,
    paddingLeft: spacing.lg,
  },
  emptyState: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
  },
  cursor: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    color: colors.accent,
    marginLeft: 2,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
  },
  statusText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.sync,
  },
  confidenceText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
  },
});

export default CoachPanel;
