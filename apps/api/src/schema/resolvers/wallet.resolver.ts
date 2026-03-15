import { dataStore } from '../../db/seed';
import { getRewardsForCard } from '../../db/rewardRules';
import { CardType, Card, CARD_DISPLAY_NAMES } from '../../types';

/**
 * Resolvers for user profile and card wallet queries/mutations.
 *
 * The wallet is the user's collection of active Neo cards.
 * Each card type has different reward rates per spending category.
 */
export const walletResolvers = {
  Query: {
    /**
     * Returns the authenticated user's profile with their cards.
     * In production, this would use the JWT to identify the user.
     */
    me: () => dataStore.user,
  },

  Mutation: {
    /**
     * Adds a new card to the user's wallet.
     * Prevents duplicate card types — each type can only be added once.
     */
    addCard: (_: unknown, { cardType }: { cardType: CardType }) => {
      const existing = dataStore.cards.find((c) => c.cardType === cardType);
      if (existing) {
        throw new Error(`Card type ${cardType} is already in your wallet`);
      }

      const newCard: Card = {
        id: `card-${cardType.toLowerCase().replace(/_/g, '-')}`,
        cardType,
        cardName: CARD_DISPLAY_NAMES[cardType],
        isActive: true,
        rewards: getRewardsForCard(cardType),
      };

      dataStore.cards.push(newCard);
      return newCard;
    },
  },
};
