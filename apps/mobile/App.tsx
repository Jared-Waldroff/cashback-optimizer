import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from './src/graphql/client';
import { AppNavigator } from './src/navigation/AppNavigator';

/**
 * Root component for the Neo Cashback Optimizer mobile app.
 *
 * Wraps the navigation tree with the Apollo GraphQL provider
 * for data fetching. Uses a dark status bar to match the app theme.
 */
export default function App(): JSX.Element {
  return (
    <ApolloProvider client={apolloClient}>
      <StatusBar style="light" />
      <AppNavigator />
    </ApolloProvider>
  );
}
