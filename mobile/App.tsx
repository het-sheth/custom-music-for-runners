/**
 * StrideSync 2.1 - React Native (Expo) Application
 * Athletic-Performance Design System
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { HomeScreen } from './src/screens/HomeScreen';
import { colors, typography } from './src/theme';

// Prevent auto-hide of splash screen
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Load fonts - will continue even if some fail
        await Promise.allSettled([
          Font.loadAsync({
            'Inter-Regular': require('./assets/fonts/Inter-Regular.ttf'),
          }),
          Font.loadAsync({
            'Inter-Medium': require('./assets/fonts/Inter-Medium.ttf'),
          }),
          Font.loadAsync({
            'Inter-SemiBold': require('./assets/fonts/Inter-SemiBold.ttf'),
          }),
          Font.loadAsync({
            'Inter-Bold': require('./assets/fonts/Inter-Bold.ttf'),
          }),
          Font.loadAsync({
            'SpaceMono-Regular': require('./assets/fonts/SpaceMono-Regular.ttf'),
          }),
        ]);
      } catch (e) {
        console.warn('Font loading error:', e);
        // Continue without custom fonts - will use system fonts
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>STRIDESYNC</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container} onLayout={onLayoutRootView}>
      <StatusBar style="light" backgroundColor={colors.background} />
      <HomeScreen />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginTop: 20,
  },
});
