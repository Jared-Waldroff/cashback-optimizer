import { ApolloClient, InMemoryCache } from '@apollo/client';

/**
 * Apollo Client instance configured to connect to the local GraphQL API.
 *
 * In production, the URI would come from an environment variable
 * and include authentication headers via an Apollo Link.
 */
export const apolloClient = new ApolloClient({
  uri: 'http://localhost:4000/graphql',
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          transactions: {
            // Merge paginated results by appending edges
            keyArgs: ['filter'],
            merge(existing, incoming) {
              if (!existing) return incoming;
              return {
                ...incoming,
                edges: [...existing.edges, ...incoming.edges],
              };
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});
