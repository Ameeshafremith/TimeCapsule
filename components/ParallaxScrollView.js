import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedScrollHandler,
} from 'react-native-reanimated';
import AuroraBackground from './AuroraBackground';
import { COLORS, TAB_BAR_SPACE } from '../constants/theme';

// Screen wrapper: aurora background + scroll view that drives the parallax.
export default function ParallaxScrollView({
    children,
    contentContainerStyle,
    withTabBar = true,
}) {
    const scrollY = useSharedValue(0);

    const onScroll = useAnimatedScrollHandler((event) => {
        scrollY.value = event.contentOffset.y;
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
            <AuroraBackground scrollY={scrollY} />
            <SafeAreaView style={styles.safe} edges={['top']}>
                <Animated.ScrollView
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.content,
                        withTabBar && { paddingBottom: TAB_BAR_SPACE },
                        contentContainerStyle,
                    ]}
                >
                    {children}
                </Animated.ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor:COLORS.background
    },
    safe: { 
        flex: 1 
    },
    content: { 
        paddingHorizontal: 20, 
        paddingTop: 16 
    },
});
