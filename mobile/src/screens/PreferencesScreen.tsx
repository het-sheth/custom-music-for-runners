import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../theme';
import { usePreferencesStore, useMusicPreferences } from '../store/usePreferencesStore';
import { usePlaylistStore, useIsGenerating, useCurrentPlaylist } from '../store/usePlaylistStore';
import { useAnalysis } from '../store/useAnalysisStore';
import { Genre, Mood } from '../types';
import Button from '../components/common/Button';
import Chip from '../components/common/Chip';
import Card from '../components/common/Card';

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
  const currentPlaylist = useCurrentPlaylist();
  const analysis = useAnalysis();

  const [targetPace, setTargetPace] = useState(
    analysis?.avgPace || musicPreferences.targetPace
  );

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
            <Card key={track.id} style={styles.trackCard}>
              <View style={styles.trackRow}>
                <View style={styles.trackNumber}>
                  <Text style={styles.trackNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.trackInfo}>
                  <Text style={styles.trackTitle}>{track.title}</Text>
                  <Text style={styles.trackMeta}>
                    {track.bpm} BPM · {Math.round(track.duration / 60)} min · {track.genre}
                  </Text>
                </View>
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
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackNumber: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  trackNumberText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  trackMeta: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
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
