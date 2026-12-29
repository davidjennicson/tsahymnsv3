import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { SONGBOOKS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS, getCardSurface } from '../theme';

const SONGBOOK_SUBS: Record<string, string> = {
  esa: '874 English hymns',
  tsa: '535 Tamil & English songs',
  tcs: '7,229 Christian songs',
};

export const SongbooksScreen: React.FC = () => {
  const { colors, push, back } = useApp();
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
      <ScreenHeader title="Song" dimTitle="book" showBack onBack={back} />

      <Text style={[styles.eyebrow, { color: colors.t2 }]}>COLLECTIONS</Text>

      {isTablet ? (
        <View style={styles.cardGrid}>
          {SONGBOOKS.map((sb, k) => (
            <Pressable
              key={sb.k}
              onPress={() => push({ s: 'numbers', k })}
              style={({ pressed }) => [
                styles.sbCard,
                { width: isWideTablet ? '31.5%' : '48.2%' },
                cardSurface,
                pressed && { opacity: 0.72, transform: [{ scale: 0.98 }] },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.tint }]}>
                <Icon name="songs" size={25} color={colors.red} strokeWidth={1.7} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.fg }]}>
                {sb.n}
              </Text>
              <Text style={[styles.cardSub, { color: colors.t2 }]}>
                {SONGBOOK_SUBS[sb.k] ?? ''}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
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
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={[styles.rowText, { color: colors.fg }]}>{sb.n}</Text>
                    {!!SONGBOOK_SUBS[sb.k] && (
                      <Text style={[styles.rowSub, { color: colors.t2 }]}>
                        {SONGBOOK_SUBS[sb.k]}
                      </Text>
                    )}
                  </View>
                  <Icon name="next" size={15} color={colors.t3} strokeWidth={2.2} />
                </View>
                {!isLast && (
                  <View style={[styles.divider, { backgroundColor: colors.line }]} />
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
    marginTop: 22,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  sbCard: {
    minHeight: 176,
    borderRadius: 20,
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: 17.5,
    textAlign: 'center',
    lineHeight: 23,
  },
  cardSub: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    textAlign: 'center',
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
  },
  rowSub: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
