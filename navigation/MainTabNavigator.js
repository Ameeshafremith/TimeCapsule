import React, { useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurTargetView } from 'expo-blur';

import HomeScreen from '../screens/HomeScreen';
import MemoriesScreen from '../screens/MemoriesScreen';
import CreateMemoryScreen from '../screens/CreateMemoryScreen';
import CapsulesScreen from '../screens/CapsulesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import GlassTabBar from '../components/GlassTabBar';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  const homeRef = useRef(null);
  const memoriesRef = useRef(null);
  const createRef = useRef(null);
  const capsulesRef = useRef(null);
  const profileRef = useRef(null);

  const blurTargets = {
    Home: homeRef,
    Memories: memoriesRef,
    Create: createRef,
    Capsules: capsulesRef,
    Profile: profileRef,
  };

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => (
        <GlassTabBar
          {...props}
          backgroundRef={
            blurTargets[
              props.state.routes[props.state.index].name
            ]
          }
        />
      )}
      screenOptions={{ headerShown: false }}
      screenLayout={({ children, route }) => (
        <BlurTargetView
          ref={blurTargets[route.name]}
          style={{ flex: 1 }}
        >
          {children}
        </BlurTargetView>
      )}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Memories" component={MemoriesScreen} />
      <Tab.Screen name="Create" component={CreateMemoryScreen} />
      <Tab.Screen name="Capsules" component={CapsulesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}