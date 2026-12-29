import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  bookIndexByName,
  BOOKS,
  getTodaysPromise,
} from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';
import { BookmarkItem } from '../types';

export const HomeScreen: React.FC = () => {
  const {
    colors,
    isMark,
    toggleBookmark,
    lastRead,
    push,
    openPoster,
  } = useApp();
  const insets = useSafeAreaInsets();
  const promise = getTodaysPromise();
  const promiseId = `v:${promise.b}:${promise.c}:${promise.v}`;
  const isPromiseSaved = isMark(promiseId);
  const promiseBookIdx = bookIndexByName(promise.b);

  const promiseItem: BookmarkItem = {
    id: promiseId,
    kind: 'Verse',
    title: `${promise.b} ${promise.c}:${promise.v}`,
    text: promise.t,
    r: { s: 'chapter', b: promiseBookIdx, c: promise.c },
  };

  const cardSurface = getCardSurface(colors);

  const renderGridCard = (
    icon: IconName,
    title: string,
    onPress: () => void
  ) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.gridCard,
        cardSurface,
        pressed && { opacity: 0.72, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.tint }]}>
        <Icon name={icon} size={22} color={colors.red} strokeWidth={1.7} />
      </View>
      <Text style={[styles.cardTitle, { color: colors.fg }]}>{title}</Text>
    </Pressable>
  );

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
      <ScreenHeader
        title=""
        showSettings
        onSettings={() => push({ s: 'settings' })}
      />

      {/* Today's Promise Card */}
      <View style={[styles.promiseCard, cardSurface]}>
        <Text style={[styles.eyebrowRed, { color: colors.red }]}>
          TODAY’S PROMISE
        </Text>
        <Text style={[styles.promiseVerse, { color: colors.fg }]}>
          {promise.t}
        </Text>
        <Text style={[styles.promiseRef, { color: colors.t2 }]}>
          <Text style={{ color: colors.fg, fontFamily: FONTS.sansSemi }}>
            {promise.b} {promise.c}:{promise.v}
          </Text>
          {'  ·  KJV'}
        </Text>

        <View style={[styles.pbar, { borderTopColor: colors.line }]}>
          <Pressable
            onPress={() => push({ s: 'chapter', b: promiseBookIdx, c: promise.c })}
            style={({ pressed }) => [
              styles.readLink,
              pressed && { opacity: 0.55 },
            ]}
          >
            <Text style={[styles.readLinkText, { color: colors.red }]}>
              Read chapter
            </Text>
            <Icon name="next" size={15} color={colors.red} strokeWidth={2.3} />
          </Pressable>

          <View style={styles.pbarActions}>
            <Pressable
              onPress={() =>
                openPoster(promise.t, `${promise.b} ${promise.c}:${promise.v}`, 'KJV', {
                  bookIdx: promiseBookIdx,
                  chapter: promise.c,
                  verseNums: [promise.v],
                  sourceLang: 'en',
                })
              }
              style={({ pressed }) => [
                styles.pbarIconBtn,
                pressed && { opacity: 0.5 },
              ]}
              accessibilityLabel="Share verse"
            >
              <Icon name="share" size={19} color={colors.t2} strokeWidth={1.75} />
            </Pressable>
            <Pressable
              onPress={() => toggleBookmark(promiseItem)}
              style={({ pressed }) => [
                styles.pbarIconBtn,
                pressed && { opacity: 0.5 },
              ]}
              accessibilityLabel="Save verse"
            >
              <Icon
                name="mark"
                size={19}
                color={isPromiseSaved ? colors.red : colors.t2}
                strokeWidth={1.75}
                filled={isPromiseSaved}
              />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Continue Reading Card */}
      {lastRead && BOOKS[lastRead.b] && (
        <Pressable
          onPress={() => push({ s: 'chapter', b: lastRead.b, c: lastRead.c })}
          style={({ pressed }) => [
            styles.contCard,
            cardSurface,
            pressed && { opacity: 0.72 },
          ]}
        >
          <View style={[styles.contIconBox, { backgroundColor: colors.tint }]}>
            <Icon name="bible" size={18} color={colors.red} strokeWidth={1.75} />
          </View>
          <View style={styles.contTextWrap}>
            <Text style={[styles.contTitle, { color: colors.fg }]}>
              Continue reading
            </Text>
            <Text style={[styles.contSub, { color: colors.t2 }]}>
              {BOOKS[lastRead.b].n} {lastRead.c}
            </Text>
          </View>
          <Icon name="next" size={15} color={colors.t3} strokeWidth={2.2} />
        </Pressable>
      )}

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        <View style={styles.gridRow}>
          {renderGridCard('bible', 'Bible', () => push({ s: 'bible' }))}
          {renderGridCard('songs', 'Songbook', () => push({ s: 'songs' }))}
        </View>
        <View style={styles.gridRow}>
          {renderGridCard('doc', 'Doctrine', () => push({ s: 'doctrine' }))}
          {renderGridCard('mark', 'Bookmarks', () => push({ s: 'marks' }))}
        </View>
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
  promiseCard: {
    borderRadius: 16,
    paddingTop: 18,
    paddingHorizontal: 18,
    marginTop: 8,
    overflow: 'hidden',
  },
  eyebrowRed: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
  },
  promiseVerse: {
    fontFamily: FONTS.serifMedium,
    fontSize: 20,
    lineHeight: 29.5,
    letterSpacing: -0.15,
    marginTop: 10,
    marginBottom: 12,
  },
  promiseRef: {
    fontFamily: FONTS.sans,
    fontSize: 13,
  },
  pbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginHorizontal: -18,
    paddingLeft: 18,
    paddingRight: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  readLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 12,
  },
  readLinkText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15,
  },
  pbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pbarIconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  contIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contTextWrap: {
    flex: 1,
  },
  contTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  contSub: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    marginTop: 1,
  },
  grid: {
    gap: 12,
    marginTop: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCard: {
    flex: 1,
    minHeight: 118,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15.5,
    letterSpacing: -0.25,
  },
});
