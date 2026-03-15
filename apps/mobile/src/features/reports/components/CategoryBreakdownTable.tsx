import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CategorySummary } from '../../../shared/types/graphql';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';

interface CategoryBreakdownTableProps {
  readonly categories: readonly CategorySummary[];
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
 * Table showing spending and cashback breakdown by category.
 *
 * Each row displays: category name, total spent, actual cashback earned,
 * optimal cashback possible, and number of transactions.
 * Categories where actual < optimal are highlighted to show optimization opportunities.
 */
export function CategoryBreakdownTable({ categories }: CategoryBreakdownTableProps): JSX.Element {
  const sorted = [...categories].sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <View style={styles.container}>
      {/* Table header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, styles.categoryCol]}>Category</Text>
        <Text style={[styles.headerCell, styles.amountCol]}>Spent</Text>
        <Text style={[styles.headerCell, styles.cashbackCol]}>Earned</Text>
        <Text style={[styles.headerCell, styles.cashbackCol]}>Optimal</Text>
      </View>

      {/* Category rows */}
      {sorted.map((cat) => {
        const hasMissed = cat.optimalCashback > cat.actualCashback;
        const icon = CATEGORY_ICONS[cat.category] ?? '📦';
        const label = cat.category.charAt(0) + cat.category.slice(1).toLowerCase();

        return (
          <View key={cat.category} style={styles.row}>
            <View style={[styles.cell, styles.categoryCol]}>
              <Text style={styles.icon}>{icon}</Text>
              <View>
                <Text style={styles.categoryName}>{label}</Text>
                <Text style={styles.txnCount}>{cat.transactionCount} txns</Text>
              </View>
            </View>
            <Text style={[styles.cell, styles.amountCol, styles.amountText]}>
              {formatCurrency(cat.totalSpent)}
            </Text>
            <Text style={[styles.cell, styles.cashbackCol, styles.earnedText]}>
              {formatCurrency(cat.actualCashback)}
            </Text>
            <Text
              style={[
                styles.cell,
                styles.cashbackCol,
                hasMissed ? styles.missedText : styles.optimalText,
              ]}
            >
              {formatCurrency(cat.optimalCashback)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerCell: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    alignItems: 'center',
  },
  cell: {
    ...typography.small,
  },
  categoryCol: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  amountCol: {
    flex: 1.2,
    textAlign: 'right',
  },
  cashbackCol: {
    flex: 1,
    textAlign: 'right',
  },
  icon: {
    fontSize: 16,
  },
  categoryName: {
    ...typography.small,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  txnCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  amountText: {
    color: colors.textSecondary,
  },
  earnedText: {
    color: colors.accent,
    fontWeight: '600',
  },
  optimalText: {
    color: colors.accent,
    fontWeight: '600',
  },
  missedText: {
    color: colors.warning,
    fontWeight: '600',
  },
});
