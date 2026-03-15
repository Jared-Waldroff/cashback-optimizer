import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TransactionWithCard } from '../../../shared/types/graphql';
import { colors, CARD_COLORS, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import { formatDate } from '../../../shared/utils/dates';
import { OptimizationTip } from './OptimizationTip';

interface TransactionRowProps {
  readonly transaction: TransactionWithCard;
  readonly showTip: boolean;
}

const CATEGORY_ICONS: Record<string, string> = {
  GROCERIES: '🛒',
  GAS: '⛽',
  RECURRING: '🔄',
  DINING: '🍽️',
  TRAVEL: '✈️',
  OTHER: '📦',
};

/**
 * Single transaction row in the transaction feed.
 *
 * Shows merchant name, amount, date, cashback earned, and the card used.
 * If the transaction was made on a suboptimal card, an optimization tip
 * badge appears showing which card would have been better.
 */
export function TransactionRow({ transaction, showTip }: TransactionRowProps): JSX.Element {
  const cardColor = CARD_COLORS[transaction.card.cardType] ?? colors.cardBasic;
  const icon = CATEGORY_ICONS[transaction.category] ?? '📦';

  return (
    <View style={styles.container}>
      {/* Main row */}
      <View style={styles.row}>
        {/* Category icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{icon}</Text>
        </View>

        {/* Merchant and metadata */}
        <View style={styles.details}>
          <Text style={styles.merchantName}>{transaction.merchantName}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.date}>{formatDate(transaction.date)}</Text>
            <View style={[styles.cardBadge, { backgroundColor: cardColor + '20' }]}>
              <View style={[styles.cardDot, { backgroundColor: cardColor }]} />
              <Text style={[styles.cardName, { color: cardColor }]}>
                {transaction.card.cardName}
              </Text>
            </View>
          </View>
        </View>

        {/* Amount and cashback */}
        <View style={styles.amounts}>
          <Text style={styles.amount}>{formatCurrency(transaction.amount)}</Text>
          <Text style={styles.cashback}>
            {formatCurrency(transaction.cashbackEarned, true)}
          </Text>
        </View>
      </View>

      {/* Optimization tip (if applicable) */}
      {showTip && transaction.optimizationTip && (
        <OptimizationTip tip={transaction.optimizationTip} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  icon: {
    fontSize: 18,
  },
  details: {
    flex: 1,
  },
  merchantName: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  date: {
    ...typography.small,
    color: colors.textMuted,
  },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  cardDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  cardName: {
    ...typography.caption,
    fontWeight: '600',
  },
  amounts: {
    alignItems: 'flex-end',
  },
  amount: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  cashback: {
    ...typography.small,
    color: colors.accent,
    marginTop: 2,
  },
});
