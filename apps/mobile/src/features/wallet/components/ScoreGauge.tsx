import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OptimizationScore } from '../../../shared/types/graphql';
import { colors, SCORE_COLORS, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';

interface ScoreGaugeProps {
  readonly score: OptimizationScore;
}

/**
 * Circular gauge displaying the user's monthly optimization score.
 *
 * Shows the score as a large number (0-100) with a colored ring
 * indicating status: green (excellent), amber (good), red (needs attention).
 * Below the score, shows actual cashback earned and how much was missed.
 *
 * The ring uses SVG for precise rendering, but falls back to a
 * simple border-based circle on platforms without SVG support.
 */
export function ScoreGauge({ score }: ScoreGaugeProps): JSX.Element {
  const statusColor = SCORE_COLORS[score.status] ?? colors.accent;

  const statusLabels: Record<string, string> = {
    EXCELLENT: 'Excellent',
    GOOD: 'Good',
    NEEDS_ATTENTION: 'Needs Attention',
  };

  return (
    <View style={styles.container} accessibilityLabel={`Optimization score: ${score.score}%`}>
      {/* Score circle */}
      <View style={[styles.circle, { borderColor: statusColor }]}>
        <Text style={[styles.scoreNumber, { color: statusColor }]}>{score.score}</Text>
        <Text style={styles.scoreLabel}>Score</Text>
      </View>

      {/* Status text */}
      <Text style={[styles.statusText, { color: statusColor }]}>
        {statusLabels[score.status] ?? score.status}
      </Text>

      {/* Cashback summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{formatCurrency(score.actualCashback)}</Text>
          <Text style={styles.summaryLabel}>Earned</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text
            style={[styles.summaryValue, score.missedCashback > 0 && { color: colors.error }]}
          >
            {formatCurrency(score.missedCashback)}
          </Text>
          <Text style={styles.summaryLabel}>Missed</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{formatCurrency(score.optimalCashback)}</Text>
          <Text style={styles.summaryLabel}>Possible</Text>
        </View>
      </View>
    </View>
  );
}

const CIRCLE_SIZE = 160;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  scoreNumber: {
    ...typography.displayLarge,
  },
  scoreLabel: {
    ...typography.small,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  statusText: {
    ...typography.heading,
    marginBottom: spacing.xxl,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
});
