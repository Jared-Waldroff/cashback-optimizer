import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { readFileSync } from 'fs';
import { join } from 'path';
import { resolvers } from './schema/resolvers';
import { dataStore } from './db/seed';

/**
 * Neo Cashback Optimizer — GraphQL API Server.
 *
 * Serves the optimization engine via Apollo Server with a schema-first approach.
 * The schema is loaded from the .graphql file to maintain a single source of truth.
 *
 * In production, this would connect to Supabase for persistence and
 * use JWT tokens for authentication. For this demo, data is seeded
 * in memory on startup.
 */

const typeDefs = readFileSync(join(__dirname, 'schema', 'typeDefs.graphql'), 'utf-8');

async function startServer() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
    context: async () => ({ userId: dataStore.user.id }),
  });

  console.log(`🚀 Neo Cashback Optimizer API ready at ${url}`);
  console.log(`📊 ${dataStore.transactions.length} transactions seeded`);
  console.log(`💳 ${dataStore.cards.length} cards configured`);
  console.log(`👤 Demo user: ${dataStore.user.displayName}`);
}

startServer().catch(console.error);
