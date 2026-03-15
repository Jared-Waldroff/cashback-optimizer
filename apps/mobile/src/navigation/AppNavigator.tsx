import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../features/wallet/screens/HomeScreen';
import { TransactionFeedScreen } from '../features/transactions/screens/TransactionFeedScreen';
import { AddTransactionScreen } from '../features/transactions/screens/AddTransactionScreen';
import { MonthlyReportScreen } from '../features/reports/screens/MonthlyReportScreen';
import { RootTabParamList } from '../shared/types/navigation';
import { colors, typography } from '../shared/theme';
import { Text, StyleSheet, View } from 'react-native';

const Tab = createBottomTabNavigator<RootTabParamList>();

/**
 * Root navigation structure for the Cashback Optimizer app.
 *
 * Uses a bottom tab navigator with 4 tabs:
 * - Home: Card wallet and optimization score
 * - Transactions: Categorized transaction feed with tips
 * - Add: Log a new transaction (center button)
 * - Reports: Monthly spending analysis
 *
 * The dark theme carries through to the tab bar for visual consistency.
 */
export function AppNavigator(): JSX.Element {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: styles.tabLabel,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarIcon: ({ color }) => <TabIcon label="🏠" color={color} />,
          }}
        />
        <Tab.Screen
          name="Transactions"
          component={TransactionFeedScreen}
          options={{
            tabBarIcon: ({ color }) => <TabIcon label="📋" color={color} />,
          }}
        />
        <Tab.Screen
          name="AddTransaction"
          component={AddTransactionScreen}
          options={{
            tabBarLabel: 'Add',
            tabBarIcon: () => (
              <View style={styles.addButton}>
                <Text style={styles.addButtonText}>+</Text>
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="Reports"
          component={MonthlyReportScreen}
          options={{
            tabBarIcon: ({ color }) => <TabIcon label="📊" color={color} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function TabIcon({ label }: { label: string; color: string }): JSX.Element {
  return <Text style={styles.tabIcon}>{label}</Text>;
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 85,
    paddingBottom: 20,
    paddingTop: 8,
  },
  tabLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  tabIcon: {
    fontSize: 22,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  addButtonText: {
    fontSize: 28,
    color: colors.background,
    fontWeight: '700',
    lineHeight: 30,
  },
});
