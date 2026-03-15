import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OptimizationTip as OptimizationTipType } from '../../../shared/types/graphql';
import { colors, CARD_COLORS, spacing, typography } from '../../../shared/theme';
import { formatCurrency, formatPercent } from '../../../shared/utils/currency';

interface OptimizationTipProps {
  readonly tip: OptimizationTipType;
}

/**
 * Inline tip shown below a transaction when a better card existed.
 *
 * Displays which card would have earned more cashback and by how much.
 * Uses a warning-colored accent bar to draw attention without being alarming.
 *
 * Example: "Use Neo World Elite (5.0%) instead — you missed $4.00"
 */
export function OptimizationTip({ tip }: OptimizationTipProps): JSX.Element {
  const betterCardColor = CARD_COLORS[tip.betterCard.cardType] ?? colors.accent;

  return (
    <View style={styles.container} accessibilityLabel={tip.message}>
      <View style={styles.tipBar} />
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>Better option: </Text>
          <Text style={[styles.cardName, { color: betterCardColor }]}>
            {tip.betterCard.cardName}
          </Text>
          <Text style={styles.rate}> ({formatPercent(tip.betterCashbackPercent)})</Text>
        </View>
        <Text style={styles.missed}>
          You missed {formatCurrency(tip.missedAmount)} on this purchase
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tipBar: {
    width: 3,
    backgroundColor: colors.warning,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  label: {
    ...typography.small,
    color: colors.textSecondary,
  },
  cardName: {
    ...typography.small,
    fontWeight: '700',
  },
  rate: {
    ...typography.small,
    color: colors.textMuted,
  },
  missed: {
    ...typography.small,
    color: colors.warning,
    marginTop: 2,
  },
});
