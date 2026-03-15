# GraphQL Schema Reference

## Queries

### `me: User!`
Returns the authenticated user's profile and active cards.

### `transactions(filter, pagination): TransactionConnection!`
Paginated transaction list with optional category/date filtering. Each transaction includes cashback earned, optimal cashback, and optimization tips.

### `monthlySummary(month, year): MonthlySummary!`
Monthly spending summary grouped by category with actual vs. optimal cashback analysis.

### `optimizationScore(month, year): OptimizationScore!`
Score = (actual / optimal) * 100. Status: EXCELLENT (90+), GOOD (70-89), NEEDS_ATTENTION (<70).

## Mutations

### `addTransaction(input): TransactionWithCard!`
Log a purchase. Cashback is computed server-side. Returns optimization tip if a better card existed.

### `addCard(cardType): Card!`
Add a Neo card to the user's wallet.

## Key Types

| Type | Description |
|---|---|
| `User` | Profile with email, name, and card list |
| `Card` | Card with type, name, active status, and reward rules |
| `RewardRule` | Maps card type + category → cashback % |
| `TransactionWithCard` | Transaction enriched with card and optimization tip |
| `OptimizationTip` | Recommends a better card with missed amount |
| `OptimizationScore` | Monthly score with actual/optimal/missed totals |
| `MonthlySummary` | Spending breakdown by category with score |

## Enums

- `CardType`: NEO_BASIC, NEO_WORLD, NEO_WORLD_ELITE, CATHAY_WORLD_ELITE
- `MerchantCategory`: GROCERIES, GAS, RECURRING, DINING, TRAVEL, OTHER
- `ScoreStatus`: EXCELLENT, GOOD, NEEDS_ATTENTION

See `apps/api/src/schema/typeDefs.graphql` for the full annotated schema.
