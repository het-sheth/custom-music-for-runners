/**
 * Athletic-Performance Design System
 * High-contrast, minimalist aesthetic for sports tech
 */

export const colors = {
  // Core palette
  background: '#000000',
  surface: '#0A0A0A',
  surfaceElevated: '#141414',

  // Borders
  border: '#E5E5E5',
  borderSubtle: '#333333',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#666666',

  // Accent colors
  accent: '#00F0FF',       // Cyan - primary accent
  accentDim: '#00A0AA',

  // Performance indicators
  sync: '#00FF88',         // Green - perfect sync
  warning: '#FFB800',      // Amber - adjusting
  alert: '#FF3366',        // Red - out of sync
  energy: '#FF6B00',       // Orange - high energy

  // Gradients
  gradientStart: '#00F0FF',
  gradientEnd: '#00FF88',
};

export const typography = {
  // Font families - Inter is loaded via expo-font
  // Falls back to system fonts if not loaded
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
    mono: 'SpaceMono-Regular',
  },
  // System font fallbacks
  systemFontFamily: {
    regular: 'System',
    medium: 'System',
    semiBold: 'System',
    bold: 'System',
    mono: 'Courier',
  },

  // Font sizes
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    '4xl': 40,
    '5xl': 48,
    metric: 56,    // Large metric display
  },

  // Line heights
  lineHeight: {
    tight: 1.1,
    normal: 1.4,
    relaxed: 1.6,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  glow: {
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
};

// Animation durations
export const animation = {
  fast: 150,
  normal: 300,
  slow: 500,
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
};
