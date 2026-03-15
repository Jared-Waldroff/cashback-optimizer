import { gql } from '@apollo/client';

/**
 * GraphQL operations as typed gql template literals.
 * These mirror the .graphql files but are importable in TypeScript.
 */

export const GET_ME = gql`
  query GetMe {
    me {
      id
      email
      displayName
      cards {
        id
        cardType
        cardName
        isActive
        rewards {
          cardType
          category
          cashbackPercent
        }
      }
    }
  }
`;

export const GET_TRANSACTIONS = gql`
  query GetTransactions($filter: TransactionFilter, $pagination: PaginationInput) {
    transactions(filter: $filter, pagination: $pagination) {
      edges {
        id
        merchantName
        category
        amount
        date
        card {
          id
          cardType
          cardName
        }
        cashbackEarned
        optimalCashback
        optimizationTip {
          betterCard {
            id
            cardType
            cardName
          }
          betterCashbackPercent
          usedCashbackPercent
          missedAmount
          message
        }
      }
      totalCount
      hasMore
    }
  }
`;

export const GET_MONTHLY_SUMMARY = gql`
  query GetMonthlySummary($month: Int!, $year: Int!) {
    monthlySummary(month: $month, year: $year) {
      month
      year
      totalSpent
      actualCashback
      optimalCashback
      missedCashback
      categories {
        category
        totalSpent
        actualCashback
        optimalCashback
        transactionCount
      }
      optimizationScore {
        score
        actualCashback
        optimalCashback
        missedCashback
        status
      }
    }
  }
`;

export const GET_OPTIMIZATION_SCORE = gql`
  query GetOptimizationScore($month: Int!, $year: Int!) {
    optimizationScore(month: $month, year: $year) {
      score
      actualCashback
      optimalCashback
      missedCashback
      status
    }
  }
`;

export const ADD_TRANSACTION = gql`
  mutation AddTransaction($input: AddTransactionInput!) {
    addTransaction(input: $input) {
      id
      merchantName
      category
      amount
      date
      card {
        id
        cardType
        cardName
      }
      cashbackEarned
      optimalCashback
      optimizationTip {
        betterCard {
          id
          cardType
          cardName
        }
        betterCashbackPercent
        usedCashbackPercent
        missedAmount
        message
      }
    }
  }
`;
