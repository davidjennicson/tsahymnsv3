import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { TabKey } from '../types';
import { Icon, IconName } from './Icons';

const TABS: { key: TabKey; icon: IconName; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'bible', icon: 'bible', label: 'Bible' },
  { key: 'songs', icon: 'songs', label: 'Songbook' },
  { key: 'doctrine', icon: 'doc', label: 'Doctrine' },
  { key: 'marks', icon: 'mark', label: 'Bookmarks' },
];

const BTN_W = 52;
const GAP = 2;

const HIDE_NAV_ROUTES = new Set([
  'books',
  'chapters',
  'chapter',
  'numbers',
  'song',
  'topic',
  'readset',
  'settings',
  'poster',
]);

export const FloatingNav: React.FC = () => {
  const { colors, themeMode, activeTab, currentRoute, resetToTab, verseBarVisible } = useApp();
  const insets = useSafeAreaInsets();
  const isHidden = verseBarVisible || HIDE_NAV_ROUTES.has(currentRoute.s);
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.key === activeTab)
  );
  const slideX = useRef(new Animated.Value(activeIdx * (BTN_W + GAP))).current;
  const navTranslateY = useRef(new Animated.Value(0)).current;
  const navOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(slideX, {
      toValue: activeIdx * (BTN_W + GAP),
      useNativeDriver: true,
      damping: 24,
      stiffness: 280,
      mass: 0.75,
    }).start();
  }, [activeIdx, slideX]);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(navTranslateY, {
        toValue: isHidden ? 110 : 0,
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
          bottom: Math.max(16, insets.bottom + 8),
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
            borderColor: colors.line,
            backgroundColor: Platform.OS === 'android' ? colors.navbg : 'transparent',
          },
        ]}
      >
        <BlurView
          intensity={Platform.OS === 'ios' ? 65 : 35}
          tint={themeMode === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.navbg, opacity: Platform.OS === 'ios' ? 0.65 : 0.85 },
          ]}
        />
        <View style={styles.row}>
          <Animated.View
            style={[
              styles.indicator,
              {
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
                style={styles.btn}
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: isOn }}
              >
                <Icon
                  name={tab.icon}
                  size={22}
                  color={isOn ? colors.red : colors.t2}
                  strokeWidth={1.8}
                />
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
    borderRadius: 24,
    padding: 6,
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
    width: BTN_W,
    height: BTN_W,
    borderRadius: 18,
  },
  btn: {
    width: BTN_W,
    height: BTN_W,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
