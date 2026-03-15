import React, { useState } from 'react';
import { FlatList, RefreshControl, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionRow } from '../components/TransactionRow';
import { CategoryFilter } from '../components/CategoryFilter';
import { LoadingScreen } from '../../../shared/components/LoadingScreen';
import { ErrorScreen } from '../../../shared/components/ErrorScreen';
import { EmptyState } from '../../../shared/components/EmptyState';
import { MerchantCategory } from '../../../shared/types/graphql';
import { colors, spacing, typography } from '../../../shared/theme';

type FilterValue = MerchantCategory | 'all';

/**
 * Displays a categorized feed of the user's transactions with
 * cashback optimization tips inline.
 *
 * If a transaction was made on a suboptimal card, a colored badge
 * shows which card would have earned more and how much was missed.
 *
 * Supports pull-to-refresh and category filtering via tab bar.
 *
 * @navigation Tab: "Transactions" in bottom tab navigator.
 */
export function TransactionFeedScreen(): JSX.Element {
  const [activeCategory, setActiveCategory] = useState<FilterValue>('all');

  const categoryFilter = activeCategory === 'all' ? undefined : activeCategory;
  const { transactions, isLoading, error, refetch, fetchMore } = useTransactions({
    category: categoryFilter,
  });

  if (isLoading && !transactions) return <LoadingScreen />;
  if (error) return <ErrorScreen message="Couldn't load transactions" onRetry={refetch} />;

  const edges = transactions?.edges ?? [];

  return (
    <SafeAreaView style={styles.container}>
      {/* Screen header */}
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        {transactions && (
          <Text style={styles.count}>{transactions.totalCount} total</Text>
        )}
      </View>

      {/* Category filter tabs */}
      <CategoryFilter active={activeCategory} onChange={setActiveCategory} />

      {/* Transaction list */}
      {edges.length === 0 ? (
        <EmptyState message="No transactions found. Adjust your filters or add a new transaction." />
      ) : (
        <FlatList
          data={edges}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TransactionRow
              transaction={item}
              showTip={item.optimizationTip !== null}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={colors.accent}
            />
          }
          onEndReached={transactions?.hasMore ? fetchMore : undefined}
          onEndReachedThreshold={0.5}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  count: {
    ...typography.small,
    color: colors.textMuted,
  },
  list: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
  },
});
