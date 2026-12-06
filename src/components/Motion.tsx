import { PropsWithChildren, useEffect, useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';

export function FadeIn({ children, delay = 0, style }: PropsWithChildren<{ delay?: number; style?: StyleProp<ViewStyle> }>) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, delay, speed: 16, bounciness: 5, useNativeDriver: true }),
    ]).start();
  }, [delay, opacity, translateY]);

  return <Animated.View style={[style,{ opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function MotionPressable({ children, style, ...props }: PropsWithChildren<PressableProps>) {
  const scale = useRef(new Animated.Value(1)).current;
  return <Animated.View style={{ transform: [{ scale }] }}><Pressable {...props} style={style} onPressIn={event => { Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start(); props.onPressIn?.(event); }} onPressOut={event => { Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start(); props.onPressOut?.(event); }}>{children}</Pressable></Animated.View>;
}
