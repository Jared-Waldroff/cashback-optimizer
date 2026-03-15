import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation } from '@apollo/client';
import { ADD_TRANSACTION, GET_TRANSACTIONS } from '../../../graphql/operations';
import { useCards } from '../../wallet/hooks/useCards';
import { MerchantCategory, Card } from '../../../shared/types/graphql';
import { colors, CARD_COLORS, spacing, typography } from '../../../shared/theme';
import { LoadingScreen } from '../../../shared/components/LoadingScreen';

const CATEGORIES: readonly { value: MerchantCategory; label: string; icon: string }[] = [
  { value: 'GROCERIES', label: 'Groceries', icon: '🛒' },
  { value: 'GAS', label: 'Gas', icon: '⛽' },
  { value: 'RECURRING', label: 'Recurring', icon: '🔄' },
  { value: 'DINING', label: 'Dining', icon: '🍽️' },
  { value: 'TRAVEL', label: 'Travel', icon: '✈️' },
  { value: 'OTHER', label: 'Other', icon: '📦' },
];

/**
 * Form screen for logging a new transaction.
 *
 * The user enters:
 * - Merchant name (free text)
 * - Amount (currency input)
 * - Category (picker from predefined categories)
 * - Card used (picker from user's wallet)
 * - Date (defaults to today)
 *
 * On submit, the API computes cashback and returns an optimization tip
 * if a better card existed. The result is shown in an alert.
 *
 * @navigation Tab: "Add" in bottom tab navigator (center button).
 */
export function AddTransactionScreen(): JSX.Element {
  const { user, isLoading: cardsLoading } = useCards();
  const [addTransaction, { loading: submitting }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [{ query: GET_TRANSACTIONS, variables: { pagination: { limit: 20, offset: 0 } } }],
  });

  const [merchantName, setMerchantName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<MerchantCategory>('OTHER');
  const [selectedCardId, setSelectedCardId] = useState<string>('');

  if (cardsLoading) return <LoadingScreen />;

  const cards = user?.cards ?? [];
  const selectedCard = cards.find((c) => c.id === selectedCardId) ?? cards[0];

  const handleSubmit = async () => {
    const parsedAmount = parseFloat(amount);
    if (!merchantName.trim()) {
      Alert.alert('Missing Field', 'Please enter a merchant name.');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid dollar amount.');
      return;
    }
    if (!selectedCard) {
      Alert.alert('No Card', 'Please select a card.');
      return;
    }

    try {
      const { data } = await addTransaction({
        variables: {
          input: {
            merchantName: merchantName.trim(),
            category,
            amount: parsedAmount,
            date: new Date().toISOString().split('T')[0],
            cardId: selectedCard.id,
          },
        },
      });

      const result = data?.addTransaction;
      if (result?.optimizationTip) {
        Alert.alert(
          'Transaction Added',
          `Earned $${result.cashbackEarned.toFixed(2)} cashback.\n\n💡 Tip: ${result.optimizationTip.message}`,
        );
      } else {
        Alert.alert(
          'Transaction Added',
          `Great choice! You earned $${result?.cashbackEarned.toFixed(2)} with the best card for this purchase.`,
        );
      }

      // Reset form
      setMerchantName('');
      setAmount('');
      setCategory('OTHER');
      setSelectedCardId('');
    } catch (err) {
      Alert.alert('Error', 'Failed to add transaction. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Log Transaction</Text>
        <Text style={styles.subtitle}>
          Record a purchase to track your cashback optimization.
        </Text>

        {/* Merchant Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Merchant</Text>
          <TextInput
            style={styles.input}
            value={merchantName}
            onChangeText={setMerchantName}
            placeholder="e.g., Save-On-Foods"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Merchant name"
          />
        </View>

        {/* Amount */}
        <View style={styles.field}>
          <Text style={styles.label}>Amount ($)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            accessibilityLabel="Transaction amount"
          />
        </View>

        {/* Category Picker */}
        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chipGrid}>
            {CATEGORIES.map(({ value, label, icon }) => (
              <TouchableOpacity
                key={value}
                style={[styles.categoryChip, category === value && styles.categoryChipActive]}
                onPress={() => setCategory(value)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${label} category`}
                accessibilityState={{ selected: category === value }}
              >
                <Text style={styles.chipIcon}>{icon}</Text>
                <Text
                  style={[styles.chipLabel, category === value && styles.chipLabelActive]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Card Picker */}
        <View style={styles.field}>
          <Text style={styles.label}>Card Used</Text>
          <View style={styles.cardList}>
            {cards.map((card) => (
              <CardOption
                key={card.id}
                card={card}
                selected={card.id === (selectedCard?.id ?? '')}
                onPress={() => setSelectedCardId(card.id)}
              />
            ))}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
        >
          <Text style={styles.submitText}>
            {submitting ? 'Adding...' : 'Add Transaction'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function CardOption({
  card,
  selected,
  onPress,
}: {
  card: Card;
  selected: boolean;
  onPress: () => void;
}): JSX.Element {
  const cardColor = CARD_COLORS[card.cardType] ?? colors.cardBasic;

  return (
    <TouchableOpacity
      style={[styles.cardOption, selected && { borderColor: cardColor }]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={card.cardName}
      accessibilityState={{ selected }}
    >
      <View style={[styles.cardDot, { backgroundColor: cardColor }]} />
      <Text style={[styles.cardOptionText, selected && { color: cardColor }]}>
        {card.cardName}
      </Text>
    </TouchableOpacity>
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
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
  },
  field: {
    marginBottom: spacing.xxl,
  },
  label: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.lg,
    ...typography.bodyLarge,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent + '15',
  },
  chipIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  chipLabel: {
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipLabelActive: {
    color: colors.accent,
  },
  cardList: {
    gap: spacing.sm,
  },
  cardOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.md,
  },
  cardOptionText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    ...typography.bodyLarge,
    color: colors.background,
    fontWeight: '700',
  },
});
