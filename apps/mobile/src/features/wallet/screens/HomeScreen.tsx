import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCards } from '../hooks/useCards';
import { useOptimizationScore } from '../hooks/useOptimizationScore';
import { CardCarousel } from '../components/CardCarousel';
import { ScoreGauge } from '../components/ScoreGauge';
import { LoadingScreen } from '../../../shared/components/LoadingScreen';
import { ErrorScreen } from '../../../shared/components/ErrorScreen';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import { getMonthName } from '../../../shared/utils/dates';

/**
 * Home screen showing the user's card wallet and monthly optimization score.
 *
 * Displays:
 * - Greeting with user's name
 * - Horizontal card carousel of the user's active cards
 * - Circular gauge showing optimization score (actual vs. optimal cashback)
 * - Monthly earnings summary with missed cashback amount
 *
 * Data: Fetched via useCards() and useOptimizationScore() hooks.
 * Navigation: Tab navigator root screen. Tapping a card navigates to card detail.
 */
export function HomeScreen(): JSX.Element {
  const { user, isLoading: cardsLoading, error: cardsError, refetch: refetchCards } = useCards();

  // Default to March 2026 to match seed data
  const month = 3;
  const year = 2026;
  const {
    score,
    isLoading: scoreLoading,
    error: scoreError,
    refetch: refetchScore,
  } = useOptimizationScore(month, year);

  const isLoading = cardsLoading || scoreLoading;
  const error = cardsError || scoreError;

  if (isLoading && !user) return <LoadingScreen />;
  if (error) {
    return (
      <ErrorScreen
        message="Couldn't load your wallet"
        onRetry={() => {
          refetchCards();
          refetchScore();
        }}
      />
    );
  }

  const refreshing = isLoading && !!user;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            refetchCards();
            refetchScore();
          }}
          tintColor={colors.accent}
        />
      }
    >
      {/* Greeting */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Hello, {user?.displayName.split(' ')[0] ?? 'there'}
        </Text>
        <Text style={styles.subtitle}>
          {getMonthName(month)} {year} Overview
        </Text>
      </View>

      {/* Card Carousel */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Cards</Text>
        {user?.cards && user.cards.length > 0 ? (
          <CardCarousel cards={user.cards} />
        ) : (
          <Text style={styles.emptyCards}>Add a card to get started with cashback optimization.</Text>
        )}
      </View>

      {/* Optimization Score */}
      {score && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Optimization Score</Text>
          <ScoreGauge score={score} />
        </View>
      )}

      {/* Quick Stats */}
      {score && score.missedCashback > 0 && (
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Optimization Tip</Text>
          <Text style={styles.tipText}>
            You could have earned {formatCurrency(score.missedCashback)} more this month by using
            the right card for each purchase. Check your transactions to see where you can improve.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxxl,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.lg,
  },
  greeting: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  section: {
    marginTop: spacing.xxl,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  tipCard: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.xl,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  tipTitle: {
    ...typography.body,
    color: colors.warning,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  tipText: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  emptyCards: {
    ...typography.body,
    color: colors.textMuted,
    paddingHorizontal: spacing.xl,
    textAlign: 'center',
  },
});
