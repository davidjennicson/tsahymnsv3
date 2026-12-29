import React, { useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { FONTS } from '../theme';
import { Icon } from './Icons';

interface ScreenHeaderProps {
  title: string;
  dimTitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showAa?: boolean;
  onAa?: () => void;
  isSheet?: boolean;
  isCloseRight?: boolean;
  onClose?: () => void;
  showSettings?: boolean;
  onSettings?: () => void;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  dimTitle,
  showBack = false,
  onBack,
  showAa = false,
  onAa,
  isSheet = false,
  isCloseRight = false,
  onClose,
  showSettings = false,
  onSettings,
}) => {
  const { colors, themeMode, toggleTheme } = useApp();
  const rotAnim = useRef(new Animated.Value(0)).current;

  const handleTheme = () => {
    rotAnim.setValue(-90);
    Animated.timing(rotAnim, {
      toValue: 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    toggleTheme();
  };

  const rotate = rotAnim.interpolate({
    inputRange: [-90, 0],
    outputRange: ['-90deg', '0deg'],
  });

  return (
    <View>
      <View style={[styles.top, isSheet && styles.sheetTop]}>
        {showBack ? (
          <Pressable
            onPress={onBack}
            style={styles.backBtn}
            accessibilityLabel="Back"
            hitSlop={8}
          >
            <Icon name="back" size={24} color={colors.red} strokeWidth={2.2} />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
        <View style={styles.flex1} />
        {showAa && (
          <Pressable
            onPress={onAa}
            style={styles.iconBtn}
            accessibilityLabel="Reading settings"
            hitSlop={8}
          >
            <Text style={[styles.aaText, { color: colors.red }]}>Aa</Text>
          </Pressable>
        )}
        {showSettings && (
          <Pressable
            onPress={onSettings}
            style={styles.iconBtn}
            accessibilityLabel="Settings"
            hitSlop={8}
          >
            <Icon name="settings" size={20} color={colors.t2} strokeWidth={1.8} />
          </Pressable>
        )}
        {isCloseRight ? (
          <Pressable
            onPress={onClose}
            style={styles.iconBtn}
            accessibilityLabel="Done"
            hitSlop={8}
          >
            <Icon name="x" size={22} color={colors.t2} strokeWidth={2} />
          </Pressable>
        ) : !isSheet ? (
          <Pressable
            onPress={handleTheme}
            style={styles.themeBtn}
            accessibilityLabel="Switch light or dark theme"
            hitSlop={8}
          >
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Icon
                name={themeMode === 'dark' ? 'sun' : 'moon'}
                size={21}
                color={colors.t2}
                strokeWidth={1.8}
              />
            </Animated.View>
          </Pressable>
        ) : null}
      </View>

      {!!title && (
        <Text
          style={[
            styles.large,
            isSheet && styles.sheetLarge,
            { color: colors.fg },
          ]}
          numberOfLines={2}
        >
          {title}
          {dimTitle}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingTop: 8,
  },
  sheetTop: {
    minHeight: 40,
    paddingTop: 0,
  },
  spacer: {
    width: 12,
  },
  flex1: {
    flex: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  themeBtn: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  aaText: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
  },
  large: {
    fontFamily: FONTS.sansBold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.85,
    marginTop: 4,
  },
  sheetLarge: {
    fontSize: 28,
    lineHeight: 32,
  },
});
