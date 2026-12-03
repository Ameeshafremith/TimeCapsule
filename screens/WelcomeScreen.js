
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Alert,
} from 'react-native';

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#101827" />

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>⌛</Text>
        </View>

        <Text style={styles.appName}>TimeCapsule</Text>

        <Text style={styles.tagline}>
          Preserve today.{"\n"}Discover tomorrow.
        </Text>

        <Text style={styles.description}>
          Save your memories, thoughts and special moments
          today. Open them again when the time is right.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('MainTabs')}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </Pressable>

        <Text style={styles.footer}>
          Your memories. Your moments. Your future.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#263449',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#C6A45C',
  },
  icon: {
    fontSize: 48,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#E4C477',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 23,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 34,
    marginTop: 18,
  },
  description: {
    fontSize: 15,
    color: '#B8C2D1',
    textAlign: 'center',
    lineHeight: 25,
    marginTop: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#C6A45C',
    paddingVertical: 16,
    paddingHorizontal: 65,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#101827',
    fontSize: 17,
    fontWeight: 'bold',
  },
  footer: {
    color: '#8491A3',
    fontSize: 12,
    marginTop: 35,
    textAlign: 'center',
  },
});
