import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DARK_THEME, FONTS, LIGHT_THEME } from '../theme';

const TSA_LOGO = require('../../assets/tsa-logo.png');

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? DARK_THEME : LIGHT_THEME;
  const insets = useSafeAreaInsets();

  const screenOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const haloScale = useRef(new Animated.Value(0.75)).current;
  const haloOpacity = useRef(new Animated.Value(0)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(16)).current;
  const subOpacity = useRef(new Animated.Value(0)).current;
  const subY = useRef(new Animated.Value(12)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          damping: 16,
          stiffness: 180,
          mass: 0.85,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(haloScale, {
          toValue: 1.15,
          duration: 650,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(haloOpacity, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(haloOpacity, {
            toValue: 0.45,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.stagger(110, [
        Animated.parallel([
          Animated.timing(titleOpacity, {
            toValue: 1,
            duration: 340,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(titleY, {
            toValue: 0,
            duration: 360,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(subOpacity, {
            toValue: 1,
            duration: 320,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(subY, {
            toValue: 0,
            duration: 340,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onFinish();
      });
    }, 1750);

    return () => clearTimeout(timer);
  }, [
    logoScale,
    logoOpacity,
    haloScale,
    haloOpacity,
    titleOpacity,
    titleY,
    subOpacity,
    subY,
    footerOpacity,
    screenOpacity,
    onFinish,
  ]);

  return (
    <Animated.View
      style={[
        styles.root,
        {
          backgroundColor: colors.bg,
          paddingTop: insets.top,
          paddingBottom: Math.max(24, insets.bottom + 12),
          opacity: screenOpacity,
        },
      ]}
    >
      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View
            style={[
              styles.halo,
              {
                backgroundColor: colors.tint,
                opacity: haloOpacity,
                transform: [{ scale: haloScale }],
              },
            ]}
          />
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            }}
          >
            <Image source={TSA_LOGO} style={styles.logo} resizeMode="contain" />
          </Animated.View>
        </View>

        <Animated.Text
          style={[
            styles.title,
            {
              color: colors.fg,
              opacity: titleOpacity,
              transform: [{ translateY: titleY }],
            },
          ]}
        >
          Daily Word
        </Animated.Text>

        <Animated.Text
          style={[
            styles.subtitle,
            {
              color: colors.t2,
              opacity: subOpacity,
              transform: [{ translateY: subY }],
            },
          ]}
        >
          Sing to the Lord with all your heart
        </Animated.Text>
      </View>

      <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
        <Text style={[styles.creditTitle, { color: colors.t2 }]}>
          Developed by SAY group
        </Text>
        <Text style={[styles.creditSub, { color: colors.t3 }]}>
          The Salvation Army · Sion Tamil Corps Mumbai
        </Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    width: 156,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  halo: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  logo: {
    width: 124,
    height: 124,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 28,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.serif,
    fontStyle: 'italic',
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 4,
  },
  creditTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  creditSub: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    textAlign: 'center',
  },
});
