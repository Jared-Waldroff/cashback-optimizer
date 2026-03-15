import React from 'react';
import { ActivityIndicator, StyleSheet, View, Text } from 'react-native';
import { colors, spacing, typography } from '../theme';

/**
 * Full-screen loading indicator shown while data fetches.
 * Uses the app's dark theme with the Neo accent color spinner.
 */
export function LoadingScreen(): JSX.Element {
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel="Loading">
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  text: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.lg,
  },
});
