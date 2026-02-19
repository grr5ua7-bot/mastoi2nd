import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ]),
    ]).start();

    const timer = setTimeout(() => {
      onFinish();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.bg1} />
      <View style={styles.bg2} />
      <View style={styles.bg3} />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity,
            transform: [{ scale }, { rotate: rotateInterpolate }],
          },
        ]}
      >
        <Text style={styles.logo}>⚽</Text>
      </Animated.View>

      <Animated.Text style={[styles.title, { opacity }]}>
        MASTOI SPORTS
      </Animated.Text>
      <Animated.Text style={[styles.subtitle, { opacity }]}>
        Powered by Excellence
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },

  bg1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(26,115,232,0.15)',
    top: -100,
    left: -100,
  },
  bg2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(52,168,83,0.1)',
    bottom: -60,
    right: -60,
  },
  bg3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(156,39,176,0.08)',
    top: '40%',
    right: -30,
  },

  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1a73e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logo: {
    fontSize: 70,
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    letterSpacing: 1,
  },
});