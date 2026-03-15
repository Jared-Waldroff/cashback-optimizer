import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CategorySummary } from '../../../shared/types/graphql';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';

interface CashbackChartProps {
  readonly categories: readonly CategorySummary[];
}

const CATEGORY_COLORS: Record<string, string> = {
  GROCERIES: '#00D09C',
  GAS: '#4299E1',
  RECURRING: '#9F7AEA',
  DINING: '#ED8936',
  TRAVEL: '#FC5185',
  OTHER: '#718096',
};

/**
 * Horizontal bar chart comparing actual vs. optimal cashback per category.
 *
 * Each category shows two bars:
 * - Green bar: actual cashback earned
 * - Faded bar: optimal cashback possible
 *
 * The gap between bars visually represents the missed cashback opportunity.
 */
export function CashbackChart({ categories }: CashbackChartProps): JSX.Element {
  const sorted = [...categories].sort((a, b) => b.optimalCashback - a.optimalCashback);
  const maxCashback = Math.max(...sorted.map((c) => c.optimalCashback), 1);

  return (
    <View style={styles.container}>
      {sorted.map((cat) => {
        const actualWidth = (cat.actualCashback / maxCashback) * 100;
        const optimalWidth = (cat.optimalCashback / maxCashback) * 100;
        const barColor = CATEGORY_COLORS[cat.category] ?? colors.accent;
        const label = cat.category.charAt(0) + cat.category.slice(1).toLowerCase();

        return (
          <View key={cat.category} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.barContainer}>
              {/* Optimal bar (background) */}
              <View
                style={[
                  styles.bar,
                  styles.optimalBar,
                  { width: `${optimalWidth}%`, backgroundColor: barColor + '30' },
                ]}
              />
              {/* Actual bar (foreground) */}
              <View
                style={[
                  styles.bar,
                  styles.actualBar,
                  { width: `${actualWidth}%`, backgroundColor: barColor },
                ]}
              />
            </View>
            <Text style={styles.amount}>{formatCurrency(cat.actualCashback)}</Text>
          </View>
        );
      })}

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={styles.legendText}>Earned</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent + '30' }]} />
          <Text style={styles.legendText}>Possible</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  label: {
    ...typography.small,
    color: colors.textSecondary,
    width: 75,
  },
  barContainer: {
    flex: 1,
    height: 20,
    borderRadius: 4,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    borderRadius: 4,
  },
  optimalBar: {
    zIndex: 1,
  },
  actualBar: {
    zIndex: 2,
  },
  amount: {
    ...typography.small,
    color: colors.textPrimary,
    fontWeight: '600',
    width: 55,
    textAlign: 'right',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
