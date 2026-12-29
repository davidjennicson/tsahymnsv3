import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS } from '../theme';
import { TabKey } from '../types';
import { Icon, IconName } from './Icons';

const TABS: { key: TabKey; icon: IconName; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'bible', icon: 'bible', label: 'Bible' },
  { key: 'songs', icon: 'songs', label: 'Songs' },
  { key: 'doctrine', icon: 'doc', label: 'Doctrine' },
  { key: 'marks', icon: 'mark', label: 'Saved' },
];

const GAP = 4;

const ALWAYS_HIDE_NAV_ROUTES = new Set([
  'topic',
  'readset',
  'settings',
  'poster',
]);

const PHONE_ONLY_HIDE_NAV_ROUTES = new Set([
  'chapter',
  'song',
]);

export const FloatingNav: React.FC = () => {
  const { colors, themeMode, activeTab, currentRoute, resetToTab, verseBarVisible } = useApp();
  const insets = useSafeAreaInsets();
  const { isTablet } = useResponsive();
  const btnWidth = isTablet ? 92 : 64;
  const btnHeight = isTablet ? 54 : 52;

  const isHidden =
    verseBarVisible ||
    ALWAYS_HIDE_NAV_ROUTES.has(currentRoute.s) ||
    (!isTablet && PHONE_ONLY_HIDE_NAV_ROUTES.has(currentRoute.s));

  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.key === activeTab)
  );
  const slideX = useRef(new Animated.Value(activeIdx * (btnWidth + GAP))).current;
  const navTranslateY = useRef(new Animated.Value(0)).current;
  const navOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(slideX, {
      toValue: activeIdx * (btnWidth + GAP),
      useNativeDriver: true,
      damping: 24,
      stiffness: 280,
      mass: 0.75,
    }).start();
  }, [activeIdx, btnWidth, slideX]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(navTranslateY, {
        toValue: isHidden ? 120 : 0,
        damping: 22,
        stiffness: 240,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(navOpacity, {
        toValue: isHidden ? 0 : 1,
        duration: isHidden ? 160 : 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [isHidden, navTranslateY, navOpacity]);

  const handlePress = (tab: (typeof TABS)[number]) => {
    resetToTab(tab.key);
  };

  return (
    <Animated.View
      pointerEvents={isHidden ? 'none' : 'box-none'}
      style={[
        styles.wrapper,
        {
          bottom: Math.max(14, insets.bottom + 6),
          opacity: navOpacity,
          transform: [{ translateY: navTranslateY }],
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            shadowColor: colors.shadowColor,
            borderColor: colors.line2,
            backgroundColor: Platform.OS === 'android' ? colors.navbg : 'transparent',
          },
        ]}
      >
        <BlurView
          intensity={Platform.OS === 'ios' ? 70 : 38}
          tint={themeMode === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.navbg, opacity: Platform.OS === 'ios' ? 0.72 : 0.9 },
          ]}
        />
        <View style={styles.row}>
          <Animated.View
            style={[
              styles.indicator,
              {
                width: btnWidth,
                height: btnHeight,
                backgroundColor: colors.tint,
                transform: [{ translateX: slideX }],
              },
            ]}
          />
          {TABS.map((tab) => {
            const isOn = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                onPress={() => handlePress(tab)}
                style={[styles.btn, { width: btnWidth, height: btnHeight }]}
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: isOn }}
              >
                <Icon
                  name={tab.icon}
                  size={isTablet ? 20 : 19}
                  color={isOn ? colors.red : colors.t2}
                  strokeWidth={isOn ? 2 : 1.75}
                />
                <Text
                  style={[
                    styles.label,
                    {
                      color: isOn ? colors.red : colors.t2,
                      fontFamily: isOn ? FONTS.sansSemi : FONTS.sansMedium,
                      fontSize: isTablet ? 11 : 10,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  pill: {
    borderRadius: 28,
    padding: 5,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 22,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 22,
  },
  label: {
    letterSpacing: -0.1,
  },
});
