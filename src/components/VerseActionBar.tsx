   import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { FONTS, SW } from '../theme';
import { Icon } from './Icons';

interface VerseActionBarProps {
  visible: boolean;
  refText: string;
  allBookmarked: boolean;
  onHighlight: (colorIdx: number | null) => void;
  onShare: () => void;
  onBookmark: () => void;
  onClose: () => void;
}

export const VerseActionBar: React.FC<VerseActionBarProps> = ({
  visible,
  refText,
  allBookmarked,
  onHighlight,
  onShare,
  onBookmark,
  onClose,
}) => {
  const { colors, themeMode } = useApp();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: visible ? 0 : 120,
        duration: visible ? 220 : 180,
        easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: visible ? 180 : 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, translateY, opacity]);

  return (
    <Animated.View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[
        styles.wrapper,
        {
          bottom: Math.max(12, insets.bottom + 8),
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            borderColor: colors.line,
            shadowColor: colors.shadowColor,
            backgroundColor: Platform.OS === 'android' ? colors.navbg : 'transparent',
          },
        ]}
      >
        <BlurView
          intensity={Platform.OS === 'ios' ? 70 : 40}
          tint={themeMode === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.navbg, opacity: Platform.OS === 'ios' ? 0.72 : 0.9 },
          ]}
        />
        <View style={styles.top}>
          <Text style={[styles.refText, { color: colors.fg }]} numberOfLines={1}>
            {refText}
          </Text>
          <Pressable
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityLabel="Clear selection"
            hitSlop={8}
          >
            <Icon name="x" size={16} color={colors.t3} strokeWidth={2} />
          </Pressable>
        </View>
        <View style={styles.row}>
          <View style={styles.swatches}>
            {SW.map((hex, i) => (
              <Pressable
                key={hex}
                onPress={() => onHighlight(i)}
                style={[
                  styles.swatch,
                  { backgroundColor: hex, borderColor: colors.line2 },
                ]}
                accessibilityLabel={`Highlight ${i + 1}`}
              />
            ))}
            <Pressable
              onPress={() => onHighlight(null)}
              style={[styles.swatchClear, { borderColor: colors.t3 }]}
              accessibilityLabel="Remove highlight"
            >
              <Icon name="x" size={13} color={colors.t2} strokeWidth={2.2} />
            </Pressable>
          </View>
          <Pressable
            onPress={onShare}
            style={styles.actionBtn}
            accessibilityLabel="Share"
          >
            <Icon name="share" size={21} color={colors.t2} strokeWidth={1.8} />
          </Pressable>
          <Pressable
            onPress={onBookmark}
            style={styles.actionBtn}
            accessibilityLabel="Bookmark"
          >
            <Icon
              name="mark"
              size={21}
              color={allBookmarked ? colors.red : colors.t2}
              strokeWidth={1.8}
              filled={allBookmarked}
            />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 8,
    right: 8,
    alignItems: 'center',
    zIndex: 25,
  },
  bar: {
    width: '100%',
    maxWidth: 416,
    borderRadius: 20,
    paddingTop: 9,
    paddingBottom: 6,
    paddingLeft: 16,
    paddingRight: 8,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 13,
    flex: 1,
  },
  closeBtn: {
    padding: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  swatches: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  swatchClear: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
});
