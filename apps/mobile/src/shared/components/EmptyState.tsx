import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

interface EmptyStateProps {
  readonly message: string;
  readonly icon?: string;
}

/**
 * Empty state placeholder shown when a list has no items.
 * Provides helpful context rather than showing a blank screen.
 */
export function EmptyState({ message, icon = '📭' }: EmptyStateProps): JSX.Element {
  return (
    <View style={styles.container} accessibilityRole="text" accessibilityLabel={message}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xxl,
  },
  icon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  message: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
