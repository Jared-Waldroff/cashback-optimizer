import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMonthlySummary } from '../hooks/useMonthlySummary';
import { ScoreGauge } from '../../wallet/components/ScoreGauge';
import { CategoryBreakdownTable } from '../components/CategoryBreakdownTable';
import { CashbackChart } from '../components/CashbackChart';
import { LoadingScreen } from '../../../shared/components/LoadingScreen';
import { ErrorScreen } from '../../../shared/components/ErrorScreen';
import { colors, spacing, typography } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import { getMonthName } from '../../../shared/utils/dates';

/**
 * Monthly spending report with category breakdowns and cashback analysis.
 *
 * Displays:
 * - Month selector (navigate between months)
 * - Optimization score for the selected month
 * - Cashback bar chart (actual vs. optimal per category)
 * - Category breakdown table with transaction counts
 * - Total spending and cashback summary
 *
 * Data: Fetched via useMonthlySummary() hook.
 * Navigation: Tab: "Reports" in bottom tab navigator.
 */
export function MonthlyReportScreen(): JSX.Element {
  // Default to March 2026 to match seed data
  const [month, setMonth] = useState(3);
  const [year, setYear] = useState(2026);

  const { summary, isLoading, error, refetch } = useMonthlySummary(month, year);

  const goToPreviousMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  // Only show full-screen loading on initial load (no cached summary yet).
  // During month navigation, keep the UI visible and use pull-to-refresh indicator.
  if (isLoading && !summary) return <LoadingScreen />;
  if (error) return <ErrorScreen message="Couldn't load report" onRetry={refetch} />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.accent} />
      }
    >
      {/* Screen title */}
      <Text style={styles.title}>Monthly Report</Text>

      {/* Month navigator */}
      <View style={styles.monthNav}>
        <TouchableOpacity
          onPress={goToPreviousMonth}
          style={styles.navButton}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>
          {getMonthName(month)} {year}
        </Text>
        <TouchableOpacity
          onPress={goToNextMonth}
          style={styles.navButton}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {summary && (
        <>
          {/* Optimization Score */}
          <View style={styles.section}>
            <ScoreGauge score={summary.optimizationScore} />
          </View>

          {/* Summary cards */}
          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Spent</Text>
              <Text style={styles.summaryValue}>{formatCurrency(summary.totalSpent)}</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Cashback Earned</Text>
              <Text style={[styles.summaryValue, { color: colors.accent }]}>
                {formatCurrency(summary.actualCashback)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Cashback Missed</Text>
              <Text style={[styles.summaryValue, { color: colors.warning }]}>
                {formatCurrency(summary.missedCashback)}
              </Text>
            </View>
          </View>

          {/* Cashback Chart */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cashback by Category</Text>
            <CashbackChart categories={summary.categories} />
          </View>

          {/* Category Breakdown Table */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            <CategoryBreakdownTable categories={summary.categories} />
          </View>
        </>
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
    padding: spacing.xl,
    paddingBottom: spacing.xxxl * 2,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.xxl,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    gap: spacing.xl,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrow: {
    ...typography.title,
    color: colors.textPrimary,
  },
  monthLabel: {
    ...typography.heading,
    color: colors.textPrimary,
    minWidth: 160,
    textAlign: 'center',
  },
  section: {
    marginTop: spacing.xxl,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  summaryCards: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xxl,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontWeight: '700',
  },
});
