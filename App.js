import React from 'react';
import { Provider } from 'react-redux';
import { store } from './features/store';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigation/AppNavigator';
import Constants from 'expo-constants';

console.log('Execution environment:', Constants.executionEnvironment);
console.log('App ownership:', Constants.appOwnership);
console.log('App name:', Constants.expoConfig?.name);

export default function App() {
  return (
    <Provider store={store}><SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider></Provider>
  );
}
