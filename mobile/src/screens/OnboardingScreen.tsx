import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';
import { useActivityStore } from '../store/useActivityStore';
import { useAnalysisStore } from '../store/useAnalysisStore';
import { usePreferencesStore } from '../store/usePreferencesStore';
import Button from '../components/common/Button';

// Garmin brand colors
const GARMIN_BLUE = '#007DC5';
const GARMIN_DARK = '#1A1A1A';

// Sample CSV data (embedded)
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

type Screen = 'welcome' | 'login' | 'connecting' | 'syncing' | 'complete';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [syncProgress, setSyncProgress] = useState(0);
  const [activitiesFound, setActivitiesFound] = useState(0);
  const spinValue = new Animated.Value(0);

  const { importActivities } = useActivityStore();
  const { analyzeActivities } = useAnalysisStore();
  const { completeOnboarding, completeDataImport } = usePreferencesStore();

  // Spin animation for loading
  useEffect(() => {
    if (screen === 'connecting' || screen === 'syncing') {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [screen]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleLogin = () => {
    if (email && password) {
      setScreen('connecting');
      // Simulate OAuth connection
      setTimeout(() => {
        setScreen('syncing');
        simulateSync();
      }, 2000);
    }
  };

  const simulateSync = () => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        // Actually import the CSV data
        importActivities(SAMPLE_CSV);
        setTimeout(() => {
          analyzeActivities();
          completeDataImport();
          setActivitiesFound(10);
          setScreen('complete');
        }, 500);
      }
      setSyncProgress(Math.min(progress, 100));
      setActivitiesFound(Math.floor((progress / 100) * 10));
    }, 300);
  };

  const handleComplete = () => {
    completeOnboarding();
    onComplete();
  };

  // Welcome Screen
  if (screen === 'welcome') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.welcomeContent}>
          <Text style={styles.logoEmoji}>🏃</Text>
          <Text style={styles.appName}>StrideSync</Text>
          <Text style={styles.tagline}>AI-Powered Running Music</Text>

          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📊</Text>
              <Text style={styles.featureText}>Analyze your running patterns</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎵</Text>
              <Text style={styles.featureText}>Generate BPM-optimized playlists</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>Improve your performance</Text>
            </View>
          </View>

          <Button
            title="Connect Your Fitness Data"
            onPress={() => setScreen('login')}
            size="large"
            style={styles.welcomeButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  // Garmin Login Screen
  if (screen === 'login') {
    return (
      <SafeAreaView style={[styles.container, styles.garminBg]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.loginContainer}
        >
          <View style={styles.garminHeader}>
            <Text style={styles.garminLogo}>GARMIN</Text>
            <Text style={styles.garminSubtitle}>CONNECT</Text>
          </View>

          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Sign In</Text>
            <Text style={styles.loginSubtitle}>
              Connect your Garmin account to sync your running activities
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="email@example.com"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor="#999"
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[
                styles.garminButton,
                (!email || !password) && styles.garminButtonDisabled
              ]}
              onPress={handleLogin}
              disabled={!email || !password}
            >
              <Text style={styles.garminButtonText}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setScreen('welcome')}>
              <Text style={styles.backLink}>Back</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.garminDisclaimer}>
            This is a demo. No actual Garmin authentication occurs.
          </Text>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Connecting Screen
  if (screen === 'connecting') {
    return (
      <SafeAreaView style={[styles.container, styles.garminBg]}>
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }] }]}>
            <Text style={styles.spinnerIcon}>⚙️</Text>
          </Animated.View>
          <Text style={styles.loadingTitle}>Connecting to Garmin</Text>
          <Text style={styles.loadingSubtitle}>Authorizing access to your fitness data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Syncing Screen
  if (screen === 'syncing') {
    return (
      <SafeAreaView style={[styles.container, styles.garminBg]}>
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }] }]}>
            <Text style={styles.spinnerIcon}>🔄</Text>
          </Animated.View>
          <Text style={styles.loadingTitle}>Syncing Activities</Text>
          <Text style={styles.loadingSubtitle}>
            Found {activitiesFound} running activities...
          </Text>

          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${syncProgress}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(syncProgress)}%</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Complete Screen
  if (screen === 'complete') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.completeContainer}>
          <Text style={styles.completeEmoji}>✅</Text>
          <Text style={styles.completeTitle}>You're All Set!</Text>
          <Text style={styles.completeSubtitle}>
            Successfully imported {activitiesFound} running activities from Garmin Connect
          </Text>

          <View style={styles.statsSummary}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{activitiesFound}</Text>
              <Text style={styles.statLabel}>Activities</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>~30km</Text>
              <Text style={styles.statLabel}>Total Distance</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>~5h</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
          </View>

          <Button
            title="Start Creating Playlists"
            onPress={handleComplete}
            size="large"
            style={styles.completeButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  garminBg: {
    backgroundColor: GARMIN_DARK,
  },

  // Welcome Screen
  welcomeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logoEmoji: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  appName: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['4xl'],
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.lg,
    color: colors.textSecondary,
    marginBottom: spacing['3xl'],
  },
  featureList: {
    width: '100%',
    marginBottom: spacing['3xl'],
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  featureText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  welcomeButton: {
    width: '100%',
  },

  // Garmin Login Screen
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  garminHeader: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
  },
  garminLogo: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 36,
    color: '#FFFFFF',
    letterSpacing: 8,
  },
  garminSubtitle: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: GARMIN_BLUE,
    letterSpacing: 4,
    marginTop: spacing.xs,
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
  },
  loginTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: GARMIN_DARK,
    marginBottom: spacing.xs,
  },
  loginSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: '#666',
    marginBottom: spacing.xl,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: GARMIN_DARK,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: GARMIN_DARK,
  },
  garminButton: {
    backgroundColor: GARMIN_BLUE,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  garminButtonDisabled: {
    opacity: 0.5,
  },
  garminButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.md,
    color: '#FFFFFF',
  },
  backLink: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.md,
    color: GARMIN_BLUE,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  garminDisclaimer: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    color: '#666',
    textAlign: 'center',
    marginTop: spacing.xl,
  },

  // Loading Screens
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  spinner: {
    marginBottom: spacing.xl,
  },
  spinnerIcon: {
    fontSize: 64,
  },
  loadingTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  loadingSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: '#AAA',
    textAlign: 'center',
  },
  progressBar: {
    width: '80%',
    height: 8,
    backgroundColor: '#333',
    borderRadius: borderRadius.full,
    marginTop: spacing.xl,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GARMIN_BLUE,
    borderRadius: borderRadius.full,
  },
  progressText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: '#AAA',
    marginTop: spacing.sm,
  },

  // Complete Screen
  completeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  completeEmoji: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  completeTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  completeSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
  },
  statsSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: spacing['3xl'],
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.primary,
  },
  statLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  completeButton: {
    width: '100%',
  },
});
