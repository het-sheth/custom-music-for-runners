import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { Audio } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../theme';
import { usePreferencesStore, useMusicPreferences } from '../store/usePreferencesStore';
import { usePlaylistStore, useIsGenerating, useCurrentPlaylist, useGenerationStep } from '../store/usePlaylistStore';
import { useAnalysis } from '../store/useAnalysisStore';
import { Genre, Mood, Track } from '../types';
import Button from '../components/common/Button';
import Chip from '../components/common/Chip';
import Card from '../components/common/Card';

const GENERATION_STEPS = [
  { id: 1, label: 'Analyzing your running data...' },
  { id: 2, label: 'Matching BPM to your pace...' },
  { id: 3, label: 'Selecting tracks...' },
  { id: 4, label: 'Building your playlist...' },
];

const GENRES: { value: Genre; label: string; emoji: string }[] = [
  { value: 'electronic', label: 'Electronic', emoji: '🎧' },
  { value: 'rock', label: 'Rock', emoji: '🎸' },
  { value: 'hip-hop', label: 'Hip-Hop', emoji: '🎤' },
  { value: 'pop', label: 'Pop', emoji: '🎵' },
  { value: 'ambient', label: 'Ambient', emoji: '🌊' },
  { value: 'indie', label: 'Indie', emoji: '🎹' },
];

const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'energetic', label: 'Energetic', emoji: '⚡' },
  { value: 'motivational', label: 'Motivational', emoji: '🏆' },
  { value: 'intense', label: 'Intense', emoji: '🔥' },
  { value: 'uplifting', label: 'Uplifting', emoji: '✨' },
  { value: 'calm', label: 'Calm', emoji: '🧘' },
];

const DURATIONS = [15, 30, 45, 60];

export default function PreferencesScreen() {
  const navigation = useNavigation();
  const musicPreferences = useMusicPreferences();
  const { setMusicPreferences } = usePreferencesStore();
  const { generatePlaylist, setCurrentPlaylist } = usePlaylistStore();
  const isGenerating = useIsGenerating();
  const generationStep = useGenerationStep();
  const currentPlaylist = useCurrentPlaylist();
  const analysis = useAnalysis();

  const [targetPace, setTargetPace] = useState(
    analysis?.avgPace || musicPreferences.targetPace
  );

  // Audio playback state
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  // Animation for loading spinner
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isGenerating) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinValue.setValue(0);
    }
  }, [isGenerating]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const playTrack = async (track: Track) => {
    try {
      // Stop current playing track
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      if (playingTrackId === track.id) {
        // Toggle off if same track
        setPlayingTrackId(null);
        setSound(null);
        return;
      }

      if (!track.audioUrl) {
        Alert.alert('Error', 'No audio available for this track');
        return;
      }

      setIsLoadingAudio(true);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: track.audioUrl },
        { shouldPlay: true }
      );

      setSound(newSound);
      setPlayingTrackId(track.id);
      setIsLoadingAudio(false);

      // Handle playback finish
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setPlayingTrackId(null);
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsLoadingAudio(false);
      Alert.alert('Error', 'Failed to play audio');
    }
  };

  const toggleGenre = (genre: Genre) => {
    const current = musicPreferences.genres;
    const updated = current.includes(genre)
      ? current.filter((g) => g !== genre)
      : [...current, genre];

    if (updated.length > 0) {
      setMusicPreferences({ genres: updated });
    }
  };

  const selectMood = (mood: Mood) => {
    setMusicPreferences({ mood });
  };

  const selectDuration = (duration: number) => {
    setMusicPreferences({ playlistDuration: duration });
  };

  const handleGenerate = async () => {
    if (!analysis) {
      Alert.alert(
        'No Data',
        'Please import your running activities first from the Activities tab.'
      );
      return;
    }

    setMusicPreferences({ targetPace });
    await generatePlaylist({
      ...musicPreferences,
      targetPace,
    });
  };

  // Show generating/loading screen
  if (isGenerating) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.generatingContainer}>
          <Animated.View style={[styles.spinnerContainer, { transform: [{ rotate: spin }] }]}>
            <Text style={styles.spinnerEmoji}>🎵</Text>
          </Animated.View>
          <Text style={styles.generatingTitle}>Creating Your Playlist</Text>
          <Text style={styles.generatingSubtitle}>
            Optimizing for {targetPace}/km pace
          </Text>

          <View style={styles.stepsContainer}>
            {GENERATION_STEPS.map((step) => {
              const isComplete = generationStep > step.id;
              const isCurrent = generationStep === step.id;
              return (
                <View key={step.id} style={styles.stepRow}>
                  <View style={[
                    styles.stepIndicator,
                    isComplete && styles.stepComplete,
                    isCurrent && styles.stepCurrent,
                  ]}>
                    {isComplete ? (
                      <Text style={styles.stepCheckmark}>✓</Text>
                    ) : isCurrent ? (
                      <View style={styles.stepDot} />
                    ) : (
                      <Text style={styles.stepNumber}>{step.id}</Text>
                    )}
                  </View>
                  <Text style={[
                    styles.stepLabel,
                    isComplete && styles.stepLabelComplete,
                    isCurrent && styles.stepLabelCurrent,
                  ]}>
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Show playlist result if generated
  if (currentPlaylist) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultEmoji}>🎵</Text>
            <Text style={styles.resultTitle}>Playlist Ready!</Text>
            <Text style={styles.resultSubtitle}>
              {currentPlaylist.tracks.length} tracks optimized for {currentPlaylist.targetPace}/km
            </Text>
          </View>

          <Card style={styles.playlistCard}>
            <Text style={styles.playlistName}>{currentPlaylist.name}</Text>
            <View style={styles.playlistStats}>
              <View style={styles.playlistStat}>
                <Text style={styles.playlistStatValue}>{currentPlaylist.targetBPM}</Text>
                <Text style={styles.playlistStatLabel}>Target BPM</Text>
              </View>
              <View style={styles.playlistStat}>
                <Text style={styles.playlistStatValue}>
                  {Math.round(currentPlaylist.totalDuration / 60)}
                </Text>
                <Text style={styles.playlistStatLabel}>Minutes</Text>
              </View>
              <View style={styles.playlistStat}>
                <Text style={styles.playlistStatValue}>
                  {currentPlaylist.basedOnActivities}
                </Text>
                <Text style={styles.playlistStatLabel}>Runs Analyzed</Text>
              </View>
            </View>
          </Card>

          <Text style={styles.sectionTitle}>Tracks</Text>
          {currentPlaylist.tracks.map((track, index) => (
            <Card key={track.id} style={playingTrackId === track.id ?
              { ...styles.trackCard, ...styles.trackCardPlaying } :
              styles.trackCard
            }>
              <View style={styles.trackRow}>
                <TouchableOpacity
                  style={[
                    styles.playButton,
                    playingTrackId === track.id && styles.playButtonPlaying,
                  ]}
                  onPress={() => playTrack(track)}
                  disabled={isLoadingAudio}
                >
                  <Text style={styles.playButtonText}>
                    {isLoadingAudio && playingTrackId === null ? '...' :
                     playingTrackId === track.id ? '⏸' : '▶'}
                  </Text>
                </TouchableOpacity>
                <View style={styles.trackInfo}>
                  <Text style={[
                    styles.trackTitle,
                    playingTrackId === track.id && styles.trackTitlePlaying,
                  ]}>
                    {track.title}
                  </Text>
                  <Text style={styles.trackMeta}>
                    {track.bpm} BPM · {Math.round(track.duration / 60)} min · {track.genre}
                  </Text>
                </View>
                {playingTrackId === track.id && (
                  <View style={styles.nowPlayingBadge}>
                    <Text style={styles.nowPlayingText}>Playing</Text>
                  </View>
                )}
              </View>
            </Card>
          ))}

          <View style={styles.buttonRow}>
            <Button
              title="New Playlist"
              onPress={() => setCurrentPlaylist(null)}
              variant="outline"
              style={styles.buttonHalf}
            />
            <Button
              title="Save Playlist"
              onPress={() => {
                usePlaylistStore.getState().savePlaylist(currentPlaylist);
                Alert.alert('Saved', 'Playlist saved to your library!');
              }}
              style={styles.buttonHalf}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Create Playlist</Text>
          <Text style={styles.headerSubtitle}>
            Customize your running music based on your {analysis?.totalActivities || 0} past runs
          </Text>
        </View>

        {/* Genre Selection */}
        <Text style={styles.sectionTitle}>Music Genres</Text>
        <Text style={styles.sectionSubtitle}>Select one or more</Text>
        <View style={styles.chipGrid}>
          {GENRES.map((genre) => (
            <Chip
              key={genre.value}
              label={`${genre.emoji} ${genre.label}`}
              selected={musicPreferences.genres.includes(genre.value)}
              onPress={() => toggleGenre(genre.value)}
              style={styles.chip}
            />
          ))}
        </View>

        {/* Mood Selection */}
        <Text style={styles.sectionTitle}>Mood</Text>
        <Text style={styles.sectionSubtitle}>How do you want to feel?</Text>
        <View style={styles.chipGrid}>
          {MOODS.map((mood) => (
            <Chip
              key={mood.value}
              label={`${mood.emoji} ${mood.label}`}
              selected={musicPreferences.mood === mood.value}
              onPress={() => selectMood(mood.value)}
              style={styles.chip}
            />
          ))}
        </View>

        {/* Target Pace */}
        <Text style={styles.sectionTitle}>Target Pace</Text>
        <Text style={styles.sectionSubtitle}>
          Your average: {analysis?.avgPace || 'N/A'}/km
        </Text>
        <Card style={styles.paceCard}>
          <View style={styles.paceInputRow}>
            <TextInput
              style={styles.paceInput}
              value={targetPace}
              onChangeText={setTargetPace}
              placeholder="6:00"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
            />
            <Text style={styles.paceUnit}>/km</Text>
          </View>
        </Card>

        {/* Duration Selection */}
        <Text style={styles.sectionTitle}>Playlist Duration</Text>
        <View style={styles.durationRow}>
          {DURATIONS.map((duration) => (
            <Chip
              key={duration}
              label={`${duration} min`}
              selected={musicPreferences.playlistDuration === duration}
              onPress={() => selectDuration(duration)}
              style={styles.durationChip}
            />
          ))}
        </View>

        {/* Generate Button */}
        <Button
          title={isGenerating ? 'Generating...' : 'Generate Playlist'}
          onPress={handleGenerate}
          loading={isGenerating}
          disabled={isGenerating || musicPreferences.genres.length === 0}
          size="large"
          style={styles.generateButton}
        />

        {analysis && (
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>Based on your running data:</Text>
            <Text style={styles.insightText}>
              Optimal BPM for {targetPace}/km pace: ~{analysis.preferredCadence || 170} BPM
            </Text>
            <Text style={styles.insightText}>
              Fitness level: {analysis.fitnessLevel}
            </Text>
          </View>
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
  // Generating screen styles
  generatingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  spinnerContainer: {
    marginBottom: spacing.xl,
  },
  spinnerEmoji: {
    fontSize: 64,
  },
  generatingTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  generatingSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing['2xl'],
  },
  stepsContainer: {
    width: '100%',
    maxWidth: 300,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  stepComplete: {
    backgroundColor: colors.success,
  },
  stepCurrent: {
    backgroundColor: colors.primary,
  },
  stepCheckmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  stepNumber: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textMuted,
  },
  stepLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textMuted,
    flex: 1,
  },
  stepLabelComplete: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  stepLabelCurrent: {
    fontFamily: typography.fontFamily.medium,
    color: colors.textPrimary,
  },
  header: {
    marginBottom: spacing.xl,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    marginBottom: spacing.xs,
  },
  paceCard: {
    marginTop: spacing.sm,
  },
  paceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paceInput: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['3xl'],
    color: colors.textPrimary,
    textAlign: 'center',
    minWidth: 100,
  },
  paceUnit: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xl,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  durationRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  durationChip: {
    flex: 1,
  },
  generateButton: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.lg,
  },
  insightCard: {
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  insightTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  insightText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  // Result styles
  resultHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  resultEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  resultTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.textPrimary,
  },
  resultSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  playlistCard: {
    marginBottom: spacing.xl,
  },
  playlistName: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.lg,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  playlistStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  playlistStat: {
    alignItems: 'center',
  },
  playlistStatValue: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    color: colors.primary,
  },
  playlistStatLabel: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  trackCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  trackCardPlaying: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  playButtonPlaying: {
    backgroundColor: colors.primaryDark,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  trackTitlePlaying: {
    color: colors.primary,
  },
  trackMeta: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  nowPlayingBadge: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  nowPlayingText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    color: colors.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  buttonHalf: {
    flex: 1,
  },
});
