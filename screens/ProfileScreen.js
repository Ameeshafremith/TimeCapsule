
import React from 'react';
import { SafeAreaView, Text, StyleSheet } from 'react-native';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.subtitle}>
        Manage your TimeCapsule account.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
    padding: 25,
    paddingTop: 60,
  },
  title: {
    color: '#E4C477',
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#B8C2D1',
    fontSize: 15,
    marginTop: 12,
  },
});
