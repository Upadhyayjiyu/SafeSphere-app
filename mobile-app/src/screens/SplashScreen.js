import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants';

const { width } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const { user, initializing } = useAuth();
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();

    // Check auth status after brief splash delay
    const timer = setTimeout(() => {
      if (!initializing) {
        if (user) {
          // Navigated to MainTabs automatically via RootNavigator state
        } else {
          navigation.replace('Onboarding');
        }
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [initializing, user, navigation, opacityAnim, scaleAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.darker, '#120D26', COLORS.dark]}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Glow Halo */}
        <View style={styles.haloGlow} />

        {/* Shield Emblem */}
        <LinearGradient
          colors={[COLORS.gradient1, COLORS.gradient2]}
          style={styles.logoCircle}
        >
          <Ionicons name="shield-checkmark" size={54} color="#fff" />
        </LinearGradient>

        <Text style={styles.title}>SafeSphere</Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>VERSION 1.0 • AI SAFETY</Text>
        </View>

        <Text style={styles.tagline}>
          AI-Powered Personal Safety & Predictive Risk Intelligence
        </Text>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Designed for Android & iOS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darker,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  haloGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    top: -20,
  },
  logoCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  versionBadge: {
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    borderColor: 'rgba(124, 58, 237, 0.6)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D8B4FE',
    letterSpacing: 1.2,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: width * 0.8,
  },
  footer: {
    position: 'absolute',
    bottom: 36,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    letterSpacing: 0.5,
  },
});
