import React from 'react';
import { Provider } from 'react-redux';
import { store } from './features/store';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigation/AppNavigator';
import Constants from 'expo-constants';

export default function App() {
  return (
    <Provider store={store}><SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider></Provider>
  );
}
