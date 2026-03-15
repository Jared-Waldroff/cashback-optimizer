/**
 * Typed navigation parameter lists for React Navigation.
 * Ensures type-safe navigation between screens.
 */

export type RootTabParamList = {
  Home: undefined;
  Transactions: undefined;
  AddTransaction: undefined;
  Reports: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  TransactionDetail: { transactionId: string };
  CardDetail: { cardId: string };
};
