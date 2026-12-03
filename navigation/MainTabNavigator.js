
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import MemoriesScreen from '../screens/MemoriesScreen';
import CreateMemoryScreen from '../screens/CreateMemoryScreen';
import CapsulesScreen from '../screens/CapsulesScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const icons = {
  Home: '⌂',
  Memories: '▤',
  Create: '+',
  Capsules: '◷',
  Profile: '○',
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: '#E4C477',
        tabBarInactiveTintColor: '#8491A3',

        tabBarStyle: {
          backgroundColor: '#172438',
          borderTopColor: '#263449',
          borderTopWidth: 1,
          height: 75,
          paddingTop: 10,
          paddingBottom: 10,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        tabBarIcon: ({ color, focused }) => (
          <View style={[
            styles.iconContainer,
            route.name === 'Create' && styles.createIcon,
            focused && route.name === 'Create' && styles.activeCreate,
          ]}>
            <Text style={[
              styles.icon,
              { color: route.name === 'Create' ? '#101827' : color },
            ]}>
              {icons[route.name]}
            </Text>
          </View>
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Memories" component={MemoriesScreen} />
      <Tab.Screen name="Create" component={CreateMemoryScreen} />
      <Tab.Screen name="Capsules" component={CapsulesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createIcon: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#C6A45C',
    marginTop: -20,
  },
  activeCreate: {
    backgroundColor: '#E4C477',
  },
  icon: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
