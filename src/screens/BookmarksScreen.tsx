import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS, getCardSurface } from '../theme';

export const BookmarksScreen: React.FC = () => {
  const { colors, marks, removeBookmark, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const { isTablet, isWideTablet } = useResponsive();
  const cardSurface = getCardSurface(colors);
  const maxContainerWidth = isWideTablet ? 1080 : isTablet ? 860 : 640;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          maxWidth: maxContainerWidth,
          paddingHorizontal: isTablet ? 28 : 16,
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 104,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Book" dimTitle="marks" showBack onBack={back} />

      {marks.length === 0 ? (
        <View style={[styles.note, cardSurface]}>
          <Text style={[styles.noteText, { color: colors.t2 }]}>
            Nothing saved yet. Tap Save on the daily promise, or tap a verse
            while reading.
          </Text>
        </View>
      ) : isTablet ? (
        <View style={styles.tabletGrid}>
          {marks.map((m) => (
            <View key={m.id} style={[styles.tabletCard, cardSurface]}>
              <Pressable
                onPress={() => push(m.r)}
                style={({ pressed }) => [
                  styles.main,
                  pressed && { opacity: 0.65 },
                ]}
              >
                <Text style={[styles.title, { color: colors.fg }]}>
                  {m.title}
                </Text>
                <Text
                  style={[styles.sub, { color: colors.t2 }]}
                  numberOfLines={2}
                >
                  {m.kind}
                  {m.kind === 'Verse' ? ` · ${m.text}` : ''}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => removeBookmark(m.id)}
                style={({ pressed }) => [
                  styles.removeBtn,
                  pressed && { opacity: 0.5 },
                ]}
                accessibilityLabel="Remove bookmark"
                hitSlop={8}
              >
                <Icon name="x" size={18} color={colors.t3} strokeWidth={2} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <View style={[styles.groupCard, cardSurface]}>
          {marks.map((m, idx) => {
            const isLast = idx === marks.length - 1;
            return (
              <View key={m.id} style={styles.row}>
                <View style={styles.rowInner}>
                  <Pressable
                    onPress={() => push(m.r)}
                    style={({ pressed }) => [
                      styles.main,
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <Text style={[styles.title, { color: colors.fg }]}>
                      {m.title}
                    </Text>
                    <Text
                      style={[styles.sub, { color: colors.t2 }]}
                      numberOfLines={1}
                    >
                      {m.kind}
                      {m.kind === 'Verse' ? ` · ${m.text}` : ''}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => removeBookmark(m.id)}
                    style={({ pressed }) => [
                      styles.removeBtn,
                      pressed && { opacity: 0.5 },
                    ]}
                    accessibilityLabel="Remove bookmark"
                    hitSlop={8}
                  >
                    <Icon name="x" size={18} color={colors.t3} strokeWidth={2} />
                  </Pressable>
                </View>
                {!isLast && (
                  <View style={[styles.divider, { backgroundColor: colors.line }]} />
                )}
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  note: {
    borderRadius: 16,
    padding: 18,
    marginTop: 18,
  },
  noteText: {
    fontFamily: FONTS.sans,
    fontSize: 15,
    lineHeight: 22,
  },
  groupCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 18,
  },
  row: {
    paddingLeft: 16,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingRight: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  main: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.sansSemi,
    fontSize: 16,
  },
  sub: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    marginTop: 2,
  },
  removeBtn: {
    padding: 6,
  },
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 18,
  },
  tabletCard: {
    width: '48.2%',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
