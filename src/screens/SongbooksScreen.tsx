import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { SONGBOOKS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

export const SongbooksScreen: React.FC = () => {
  const { colors, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const cardSurface = getCardSurface(colors);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 36,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Song" dimTitle="book" showBack onBack={back} />

      <Text style={[styles.eyebrow, { color: colors.t2 }]}>COLLECTIONS</Text>

      <View style={[styles.groupCard, cardSurface]}>
        {SONGBOOKS.map((sb, k) => {
          const isLast = k === SONGBOOKS.length - 1;
          return (
            <Pressable
              key={sb.k}
              onPress={() => push({ s: 'numbers', k })}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            >
              <View style={styles.rowInner}>
                <Text style={[styles.rowText, { color: colors.fg }]}>{sb.n}</Text>
                <Icon name="next" size={15} color={colors.t3} strokeWidth={2.2} />
              </View>
              {!isLast && (
                <View style={[styles.divider, { backgroundColor: colors.line }]} />
              )}
            </Pressable>
          );
        })}
      </View>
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
  eyebrow: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
    marginTop: 22,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  groupCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    paddingLeft: 16,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingRight: 16,
  },
  rowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16.5,
    flex: 1,
    paddingRight: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
