import { walletResolvers } from './wallet.resolver';
import { transactionResolvers } from './transaction.resolver';
import { reportResolvers } from './report.resolver';

/**
 * Merges all resolver modules into a single resolver map for Apollo Server.
 * Each module handles a specific domain: wallet, transactions, and reports.
 */
export const resolvers = {
  Query: {
    ...walletResolvers.Query,
    ...transactionResolvers.Query,
    ...reportResolvers.Query,
  },
  Mutation: {
    ...walletResolvers.Mutation,
    ...transactionResolvers.Mutation,
  },
};
