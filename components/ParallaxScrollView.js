import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedScrollHandler,
} from 'react-native-reanimated';
import {useEntrance,EntranceLayer} from './AnimatedScreen';
import AuroraBackground from './AuroraBackground';
import { COLORS, TAB_BAR_SPACE } from '../constants/theme';

// Screen wrapper: aurora background + scroll view that drives the parallax.
function flatten(children){return React.Children.toArray(children).flatMap(child=>React.isValidElement(child)&&child.type===React.Fragment?flatten(child.props.children):[child]);}
export default function ParallaxScrollView({
    children,
    contentContainerStyle,
    withTabBar = true,
}) {
    const play=useEntrance();
    const scrollY = useSharedValue(0);

    const onScroll = useAnimatedScrollHandler((event) => {
        scrollY.value = event.contentOffset.y;
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
            <EntranceLayer play={play} index={0} style={StyleSheet.absoluteFill}><AuroraBackground scrollY={scrollY} /></EntranceLayer>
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
                    {React.Children.map(children,(child,index)=>child == null ? null : <EntranceLayer play={play} index={index+1}>{child}</EntranceLayer>)}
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
