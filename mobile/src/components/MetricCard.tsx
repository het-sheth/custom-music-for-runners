/**
 * MetricCard.tsx
 * Modular card component with 1px #E5E5E5 border
 * Displays label and large bold value with Haptic feedback on change
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, typography, spacing, borderRadius } from '../theme';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  size?: 'small' | 'medium' | 'large';
  subtitle?: string;
  hapticOnChange?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  color = colors.textPrimary,
  size = 'medium',
  subtitle,
  hapticOnChange = true,
}) => {
  const previousValue = useRef<string | number | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Haptic feedback on value change
  useEffect(() => {
    if (previousValue.current !== null && previousValue.current !== value && hapticOnChange) {
      // Trigger haptic
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Pulse animation
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
    previousValue.current = value;
  }, [value, hapticOnChange, pulseAnim]);

  const getFontSize = () => {
    switch (size) {
      case 'small':
        return typography.fontSize['2xl'];
      case 'large':
        return typography.fontSize.metric;
      default:
        return typography.fontSize['4xl'];
    }
  };

  return (
    <View style={styles.container}>
      {/* Label */}
      <Text style={styles.label}>{label}</Text>

      {/* Value */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <View style={styles.valueContainer}>
          <Text style={[styles.value, { color, fontSize: getFontSize() }]}>
            {value}
          </Text>
          {unit && (
            <Text style={[styles.unit, { color }]}>{unit}</Text>
          )}
        </View>
      </Animated.View>

      {/* Subtitle */}
      {subtitle && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: spacing.xs,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontFamily: typography.fontFamily.bold,
    color: colors.textPrimary,
    lineHeight: typography.fontSize.metric * typography.lineHeight.tight,
  },
  unit: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.lg,
    marginLeft: spacing.xs,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});

export default MetricCard;
