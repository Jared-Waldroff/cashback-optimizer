# Neo Cashback Optimizer

A React Native mobile app that helps users maximize credit card cashback rewards by analyzing spending patterns and recommending the optimal Neo Financial card for each purchase.

Built as a portfolio project targeting **Neo Financial — Junior Software Developer / Mobile Developer**.

## Screenshots

> Screenshots can be captured after running the app in the Expo simulator.

| Home / Wallet | Transactions | Add Transaction | Monthly Report |
|:---:|:---:|:---:|:---:|
| Card carousel + score gauge | Feed with optimization tips | Log purchases with card picker | Category breakdown + charts |

## Architecture

```
┌─────────────────┐     GraphQL      ┌──────────────────┐
│  React Native    │ ◄──────────────► │  Apollo Server    │
│  (Expo / TS)     │                  │  (Node.js / TS)   │
└─────────────────┘                  └──────────────────┘
                                            │
                                            ▼
                                     ┌──────────────┐
                                     │  In-Memory    │
                                     │  Data Store   │
                                     │  (Seeded)     │
                                     └──────────────┘
```

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| TypeScript | 5.3 | Strict type safety across all code |
| React Native | 0.73 | Cross-platform mobile UI |
| Expo | 50 | Development toolchain and build system |
| Apollo Server | 4.10 | GraphQL API server |
| Apollo Client | 3.9 | GraphQL client with caching |
| React Navigation | 6.x | Tab and stack navigation |
| Jest | 29.x | Unit testing with coverage |
| ESLint + Prettier | Latest | Code quality and formatting |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the GraphQL API (terminal 1)
npm run dev:api

# 3. Start the Expo dev server (terminal 2)
npm run dev:mobile

# 4. Open in simulator
# Press 'i' for iOS simulator or 'a' for Android emulator
```

The API seeds 150+ realistic transactions on startup — no database setup needed.

### Demo Data

The seed generates a user **Alex Chen** with 3 Neo cards:
- **Neo Basic** — 1% on everything
- **Neo World** — 2% groceries, 1.5% gas
- **Neo World Elite** — 5% groceries, 4% recurring, 3% gas, 2% dining

~40% of transactions intentionally use a suboptimal card, creating optimization opportunities visible in the transaction feed and reports.

## Project Structure

```
cashback-optimizer/
  apps/
    api/                          # GraphQL API (Apollo Server)
      src/
        schema/
          typeDefs.graphql        # Schema-first GraphQL types
          resolvers/              # Query and mutation resolvers
        services/
          optimization.service.ts # Core cashback optimization algorithm
          transaction.service.ts  # Transaction CRUD and analytics
        db/
          seed.ts                 # Realistic transaction generator
          rewardRules.ts          # Neo card reward rate definitions
        utils/
          currency.ts             # Currency formatting helpers
        types.ts                  # Shared TypeScript type definitions
    mobile/                       # React Native / Expo app
      src/
        features/
          wallet/                 # Home screen, card carousel, score gauge
          transactions/           # Transaction feed, filters, tips
          reports/                # Monthly reports, charts, breakdowns
        shared/
          components/             # LoadingScreen, ErrorScreen, EmptyState
          theme/                  # Colors, spacing, typography
          types/                  # GraphQL types, navigation types
          utils/                  # Currency and date formatters
        graphql/
          operations.ts           # Typed GraphQL queries and mutations
          client.ts               # Apollo Client configuration
        navigation/
          AppNavigator.tsx        # Bottom tab navigator
  docs/
    graphql-schema.md             # Schema documentation
  .github/workflows/ci.yml       # GitHub Actions CI pipeline
```

## Design Decisions

**Why GraphQL over REST?**
Neo Financial uses GraphQL in production. The nested card/reward data fits naturally into GraphQL queries — a single `transactions` query returns transaction data with card info and optimization tips, avoiding the N+1 problem REST would have.

**Why schema-first?**
The `.graphql` file is the single source of truth. Both the API resolvers and mobile app types are derived from it (via GraphQL Code Generator in production). This prevents type drift between frontend and backend.

**Why feature-based folder structure?**
Each feature (wallet, transactions, reports) is self-contained with its own screens, hooks, and components. This scales with team size — a developer can work on one feature without touching others.

**Why custom hooks for all data fetching?**
Screens are thin — they only render UI. All data fetching, caching, and business logic lives in hooks (`useCards`, `useTransactions`, `useMonthlySummary`). This makes screens easy to test and refactor.

**Why in-memory data store?**
For portfolio reviewers who want to clone and run immediately. No database setup, no environment variables, no external services. The seed data is realistic enough to demonstrate the optimization algorithm.

## Running Tests

```bash
# All tests
npm test

# API tests with coverage
npm run test:api

# Mobile tests
npm run test:mobile
```

## GraphQL Playground

With the API running, open `http://localhost:4000/graphql` for the Apollo Sandbox where you can explore the schema and run queries interactively.

Example query:
```graphql
query {
  me {
    displayName
    cards {
      cardName
      rewards {
        category
        cashbackPercent
      }
    }
  }
  optimizationScore(month: 3, year: 2026) {
    score
    status
    actualCashback
    missedCashback
  }
}
```

## License

MIT
