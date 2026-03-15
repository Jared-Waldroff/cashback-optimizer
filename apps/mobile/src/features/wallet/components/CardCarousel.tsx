import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../shared/types/graphql';
import { colors, CARD_COLORS, spacing, typography } from '../../../shared/theme';
import { formatPercent } from '../../../shared/utils/currency';

interface CardCarouselProps {
  readonly cards: readonly Card[];
}

/**
 * Horizontal scrollable carousel displaying the user's Neo cards.
 * Each card shows its type, name, and top reward categories.
 *
 * Cards are color-coded by tier for quick visual identification:
 * - Basic: gray, World: blue, World Elite: purple, Cathay: orange
 */
export function CardCarousel({ cards }: CardCarouselProps): JSX.Element {
  return (
    <FlatList
      data={cards}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      keyExtractor={(card) => card.id}
      renderItem={({ item: card }) => <CardItem card={card} />}
      snapToInterval={CARD_WIDTH + spacing.md}
      decelerationRate="fast"
    />
  );
}

function CardItem({ card }: { card: Card }): JSX.Element {
  const cardColor = CARD_COLORS[card.cardType] ?? colors.cardBasic;
  const topRewards = [...card.rewards]
    .filter((r) => r.category !== 'OTHER')
    .sort((a, b) => b.cashbackPercent - a.cashbackPercent)
    .slice(0, 3);

  return (
    <View
      style={[styles.card, { borderColor: cardColor }]}
      accessibilityRole="button"
      accessibilityLabel={`${card.cardName} card`}
    >
      {/* Card header with name and tier indicator */}
      <View style={styles.cardHeader}>
        <View style={[styles.tierDot, { backgroundColor: cardColor }]} />
        <Text style={styles.cardName}>{card.cardName}</Text>
      </View>

      {/* Top reward categories */}
      <View style={styles.rewards}>
        {topRewards.map((reward) => (
          <View key={reward.category} style={styles.rewardRow}>
            <Text style={styles.rewardCategory}>
              {reward.category.charAt(0) + reward.category.slice(1).toLowerCase()}
            </Text>
            <Text style={[styles.rewardPercent, { color: cardColor }]}>
              {formatPercent(reward.cashbackPercent)}
            </Text>
          </View>
        ))}
      </View>

      {/* Base rate */}
      <Text style={styles.baseRate}>1.0% on everything else</Text>
    </View>
  );
}

const CARD_WIDTH = 260;

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: spacing.xl,
    marginRight: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  tierDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.sm,
  },
  cardName: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  rewards: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardCategory: {
    ...typography.body,
    color: colors.textSecondary,
  },
  rewardPercent: {
    ...typography.body,
    fontWeight: '700',
  },
  baseRate: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
