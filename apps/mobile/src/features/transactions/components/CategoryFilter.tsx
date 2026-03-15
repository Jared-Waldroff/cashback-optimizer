import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MerchantCategory } from '../../../shared/types/graphql';
import { colors, spacing, typography } from '../../../shared/theme';

type FilterValue = MerchantCategory | 'all';

interface CategoryFilterProps {
  readonly active: FilterValue;
  readonly onChange: (category: FilterValue) => void;
}

const CATEGORIES: readonly { value: FilterValue; label: string; icon: string }[] = [
  { value: 'all', label: 'All', icon: '📋' },
  { value: 'GROCERIES', label: 'Groceries', icon: '🛒' },
  { value: 'GAS', label: 'Gas', icon: '⛽' },
  { value: 'RECURRING', label: 'Recurring', icon: '🔄' },
  { value: 'DINING', label: 'Dining', icon: '🍽️' },
  { value: 'TRAVEL', label: 'Travel', icon: '✈️' },
  { value: 'OTHER', label: 'Other', icon: '📦' },
];

/**
 * Horizontal scrollable category filter tabs.
 * Allows users to view transactions for a specific spending category
 * or see all transactions at once.
 */
export function CategoryFilter({ active, onChange }: CategoryFilterProps): JSX.Element {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map(({ value, label, icon }) => {
        const isActive = active === value;
        return (
          <TouchableOpacity
            key={value}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onChange(value)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${label}`}
            accessibilityState={{ selected: isActive }}
          >
            <Text style={styles.chipIcon}>{icon}</Text>
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.accent,
  },
  chipIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  chipText: {
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.background,
  },
});
