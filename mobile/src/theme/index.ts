/**
 * Strava-Inspired Design System
 * Clean, light theme with orange accents
 */

export const colors = {
  // Core palette - Strava-inspired light theme
  background: '#FFFFFF',
  surface: '#F7F7F7',
  surfaceElevated: '#FFFFFF',

  // Primary accent - Strava orange
  primary: '#FC4C02',
  primaryLight: '#FF6B35',
  primaryDark: '#E04000',

  // Borders
  border: '#E5E5E5',
  borderSubtle: '#F0F0F0',

  // Text
  textPrimary: '#242428',
  textSecondary: '#6D6D78',
  textMuted: '#8E8E93',
  textInverse: '#FFFFFF',

  // Status colors
  success: '#00C853',
  warning: '#FFB800',
  error: '#FF3B30',

  // Activity type colors
  running: '#FC4C02',
  walking: '#00C853',
  cycling: '#2196F3',

  // Music/Playlist colors
  musicAccent: '#1DB954',  // Spotify-like green for music

  // Gradients
  gradientStart: '#FC4C02',
  gradientEnd: '#FF6B35',
};

export const typography = {
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
    mono: 'SpaceMono-Regular',
  },
  systemFontFamily: {
    regular: 'System',
    medium: 'System',
    semiBold: 'System',
    bold: 'System',
    mono: 'Courier',
  },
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
    metric: 56,
  },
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHover: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  button: {
    shadowColor: '#FC4C02',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
};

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
