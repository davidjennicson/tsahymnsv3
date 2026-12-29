import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  GestureResponderEvent,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { VerseActionBar } from '../components/VerseActionBar';
import { bookName, BOOKS, LANG_LABELS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { getChapterVerses } from '../db/queries';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS, getCardSurface, getReadingFontFamily, HLS } from '../theme';
import { BookmarkItem, VerseRow } from '../types';

interface ChapterReaderScreenProps {
  bookIdx: number;
  chapter: number;
}

interface ChapterLoc {
  b: number;
  c: number;
  crossBook: boolean;
}

const MIN_FONT_SCALE = 0.95;
const MAX_FONT_SCALE = 1.7;

function touchDistance(evt: GestureResponderEvent): number | null {
  const { touches } = evt.nativeEvent;
  if (!touches || touches.length < 2) return null;
  return Math.hypot(
    touches[0].pageX - touches[1].pageX,
    touches[0].pageY - touches[1].pageY
  );
}

function getPrevLocation(b: number, c: number): ChapterLoc | null {
  if (c > 1) return { b, c: c - 1, crossBook: false };
  if (b > 0) return { b: b - 1, c: BOOKS[b - 1].c, crossBook: true };
  return null;
}

function getNextLocation(b: number, c: number): ChapterLoc | null {
  if (c < BOOKS[b].c) return { b, c: c + 1, crossBook: false };
  if (b < BOOKS.length - 1) return { b: b + 1, c: 1, crossBook: true };
  return null;
}

export const ChapterReaderScreen: React.FC<ChapterReaderScreenProps> = ({
  bookIdx,
  chapter,
}) => {
  const db = useSQLiteContext();
  const {
    colors,
    lang,
    fontSize,
    setFontSize,
    readingFont,
    bibleLayout,
    parallelBible,
    hmap,
    setHighlight,
    isMark,
    setBookmarksBulk,
    setLastRead,
    back,
    swap,
    push,
    openPoster,
    setVerseBarVisible,
    showToast,
  } = useApp();
  const insets = useSafeAreaInsets();
  const { width, isTablet, isWideTablet } = useResponsive();
  const cardSurface = getCardSurface(colors);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [verses, setVerses] = useState<VerseRow[] | null>(null);
  const [altVersesMap, setAltVersesMap] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [isPinching, setIsPinching] = useState(false);

  // Page turn animation refs
  const pageX = useRef(new Animated.Value(0)).current;
  const isTurningRef = useRef(false);
  const widthRef = useRef(width);
  const bookIdxRef = useRef(bookIdx);
  const chapterRef = useRef(chapter);
  const langRef = useRef(lang);
  const fontSizeRef = useRef(fontSize);
  const setFontSizeRef = useRef(setFontSize);
  const startDistRef = useRef<number | null>(null);
  const startSizeRef = useRef(fontSize);
  const lastCommittedRef = useRef(fontSize);
  const gestureModeRef = useRef<'none' | 'pinch' | 'swipe'>('none');

  widthRef.current = width;
  bookIdxRef.current = bookIdx;
  chapterRef.current = chapter;
  langRef.current = lang;
  fontSizeRef.current = fontSize;
  setFontSizeRef.current = setFontSize;

  const localizedBook = bookName(bookIdx, lang);
  const prevLoc = useMemo(() => getPrevLocation(bookIdx, chapter), [bookIdx, chapter]);
  const nextLoc = useMemo(() => getNextLocation(bookIdx, chapter), [bookIdx, chapter]);

  const navigateTo = useCallback(
    (loc: ChapterLoc, direction: 'prev' | 'next') => {
      if (isTurningRef.current) return;
      isTurningRef.current = true;
      const w = widthRef.current;
      const exitX = direction === 'next' ? -w * 0.92 : w * 0.92;
      const enterX = direction === 'next' ? w * 0.45 : -w * 0.45;

      Animated.timing(pageX, {
        toValue: exitX,
        duration: 170,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        if (loc.crossBook) {
          showToast(`${bookName(loc.b, langRef.current)} ${loc.c}`);
        }
        swap({ s: 'chapter', b: loc.b, c: loc.c });
        pageX.setValue(enterX);
        Animated.timing(pageX, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          isTurningRef.current = false;
        });
      });
    },
    [pageX, showToast, swap]
  );

  const navigateToRef = useRef(navigateTo);
  navigateToRef.current = navigateTo;

  const panResponder = useMemo(() => {
    const endPinch = () => {
      startDistRef.current = null;
      setIsPinching(false);
    };

    const beginPinch = (evt: GestureResponderEvent) => {
      const dist = touchDistance(evt);
      if (dist !== null && dist > 10) {
        gestureModeRef.current = 'pinch';
        startDistRef.current = dist;
        startSizeRef.current = fontSizeRef.current;
        lastCommittedRef.current = fontSizeRef.current;
        setIsPinching(true);
      }
    };

    return PanResponder.create({
      onStartShouldSetPanResponderCapture: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onMoveShouldSetPanResponderCapture: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onMoveShouldSetPanResponder: (evt, gs) => {
        if (isTurningRef.current) return false;
        if ((evt.nativeEvent.touches?.length ?? 0) >= 2) return true;
        return (
          Math.abs(gs.dx) > 16 &&
          Math.abs(gs.dx) > Math.abs(gs.dy) * 1.5
        );
      },
      onPanResponderTerminationRequest: () => gestureModeRef.current === 'none',
      onPanResponderGrant: (evt) => {
        if ((evt.nativeEvent.touches?.length ?? 0) >= 2) {
          beginPinch(evt);
        } else {
          gestureModeRef.current = 'swipe';
        }
      },
      onPanResponderMove: (evt, gs) => {
        if ((evt.nativeEvent.touches?.length ?? 0) >= 2) {
          if (gestureModeRef.current !== 'pinch') {
            pageX.setValue(0);
            beginPinch(evt);
            return;
          }
          const dist = touchDistance(evt);
          if (dist === null || dist <= 10) return;
          if (startDistRef.current === null) {
            beginPinch(evt);
            return;
          }
          const raw = startSizeRef.current * (dist / startDistRef.current);
          const clamped = Math.min(
            MAX_FONT_SCALE,
            Math.max(MIN_FONT_SCALE, Math.round(raw * 50) / 50)
          );
          if (Math.abs(clamped - lastCommittedRef.current) >= 0.02) {
            lastCommittedRef.current = clamped;
            setFontSizeRef.current(clamped);
          }
          return;
        }

        if (gestureModeRef.current === 'swipe') {
          const canPrev = getPrevLocation(bookIdxRef.current, chapterRef.current) !== null;
          const canNext = getNextLocation(bookIdxRef.current, chapterRef.current) !== null;
          const blocked = (gs.dx > 0 && !canPrev) || (gs.dx < 0 && !canNext);
          pageX.setValue(blocked ? gs.dx * 0.2 : gs.dx * 0.9);
        }
      },
      onPanResponderRelease: (_evt, gs) => {
        const mode = gestureModeRef.current;
        gestureModeRef.current = 'none';

        if (mode === 'pinch') {
          endPinch();
          return;
        }

        if (mode === 'swipe') {
          const threshold = Math.min(120, widthRef.current * 0.22);
          const goNext = gs.dx < -threshold || gs.vx < -0.5;
          const goPrev = gs.dx > threshold || gs.vx > 0.5;

          if (goNext) {
            const target = getNextLocation(bookIdxRef.current, chapterRef.current);
            if (target) {
              navigateToRef.current(target, 'next');
              return;
            }
          } else if (goPrev) {
            const target = getPrevLocation(bookIdxRef.current, chapterRef.current);
            if (target) {
              navigateToRef.current(target, 'prev');
              return;
            }
          }

          Animated.spring(pageX, {
            toValue: 0,
            damping: 24,
            stiffness: 260,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        gestureModeRef.current = 'none';
        endPinch();
        Animated.spring(pageX, {
          toValue: 0,
          damping: 24,
          stiffness: 260,
          useNativeDriver: true,
        }).start();
      },
    });
  }, [pageX]);

  useEffect(() => {
    setSelected(new Set());
    setLastRead({ b: bookIdx, c: chapter });
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [bookIdx, chapter, setLastRead]);

  useEffect(() => {
    setVerseBarVisible(selected.size > 0);
  }, [selected.size, setVerseBarVisible]);

  useEffect(() => {
    return () => setVerseBarVisible(false);
  }, [setVerseBarVisible]);

  useEffect(() => {
    let active = true;
    setVerses(null);
    const otherLang = lang === 'ta' ? 'en' : 'ta';
    Promise.all([
      getChapterVerses(db, lang, bookIdx, chapter),
      parallelBible
        ? getChapterVerses(db, otherLang, bookIdx, chapter)
        : Promise.resolve([]),
    ])
      .then(([rows, altRows]) => {
        if (!active) return;
        setVerses(rows);
        if (parallelBible) {
          const map: Record<number, string> = {};
          for (const r of altRows) map[r.verse] = r.text;
          setAltVersesMap(map);
        } else {
          setAltVersesMap({});
        }
      })
      .catch(() => {
        if (active) {
          setVerses([]);
          setAltVersesMap({});
        }
      });
    return () => {
      active = false;
    };
  }, [db, lang, parallelBible, bookIdx, chapter]);

  const toggleVerse = (verseNum: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(verseNum)) next.delete(verseNum);
      else next.add(verseNum);
      return next;
    });
  };

  const sortedSelected = useMemo(
    () => [...selected].sort((a, b) => a - b),
    [selected]
  );

  const book = BOOKS[bookIdx];

  const formattedRef = useMemo(() => {
    if (sortedSelected.length === 0) return '';
    const parts: string[] = [];
    for (let i = 0; i < sortedSelected.length; ) {
      let j = i;
      while (sortedSelected[j + 1] === sortedSelected[j] + 1) j++;
      parts.push(
        j > i
          ? `${sortedSelected[i]}–${sortedSelected[j]}`
          : `${sortedSelected[i]}`
      );
      i = j + 1;
    }
    return `${localizedBook} ${chapter}:${parts.join(', ')}`;
  }, [sortedSelected, localizedBook, chapter]);

  const verseId = (n: number) => `v:${book.n}:${chapter}:${n}`;

  const allBookmarked = useMemo(
    () => sortedSelected.length > 0 && sortedSelected.every((n) => isMark(verseId(n))),
    [sortedSelected, isMark, book.n, chapter]
  );

  const handleHighlight = (colorIdx: number | null) => {
    const ids = sortedSelected.map((n) => verseId(n));
    setHighlight(ids, colorIdx);
    setSelected(new Set());
  };

  const handleBookmark = () => {
    if (!verses) return;
    const items: BookmarkItem[] = sortedSelected.map((n) => {
      const row = verses.find((v) => v.verse === n);
      return {
        id: verseId(n),
        kind: 'Verse',
        title: `${localizedBook} ${chapter}:${n}`,
        text: row?.text || '',
        r: { s: 'chapter', b: bookIdx, c: chapter },
      };
    });
    setBookmarksBulk(items, allBookmarked);
    showToast(allBookmarked ? 'Bookmark removed' : 'Bookmarked');
  };

  const handleShare = () => {
    if (!verses) return;
    const text = sortedSelected
      .map((n) => verses.find((v) => v.verse === n)?.text || '')
      .filter(Boolean)
      .join(' ');
    openPoster(text, formattedRef, LANG_LABELS[lang], {
      bookIdx,
      chapter,
      verseNums: sortedSelected,
      sourceLang: lang,
    });
  };

  const fsPx = fontSize * 16;
  const verseFont = getReadingFontFamily(readingFont);
  const maxContainerWidth = isWideTablet ? 900 : isTablet ? 780 : 640;

  const pageOpacity = pageX.interpolate({
    inputRange: [-width * 0.9, 0, width * 0.9],
    outputRange: [0.45, 1, 0.45],
    extrapolate: 'clamp',
  });

  const pageScale = pageX.interpolate({
    inputRange: [-width * 0.9, 0, width * 0.9],
    outputRange: [0.97, 1, 0.97],
    extrapolate: 'clamp',
  });

  const chapterContent = (
    <>
      <View style={styles.chapterTitleRow}>
        <Text
          style={[
            styles.chapterHeading,
            {
              color: colors.fg,
              fontFamily: isTablet ? verseFont : FONTS.sansBold,
              fontSize: isTablet ? 28 : 30,
              lineHeight: isTablet ? 36 : 36,
            },
          ]}
        >
          {localizedBook}{' '}
          <Text style={{ color: colors.red }}>{chapter}</Text>
        </Text>
        <Text style={[styles.swipeHint, { color: colors.t3 }]}>
          Swipe to turn page
        </Text>
      </View>

      {verses === null ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.red} />
        </View>
      ) : verses.length === 0 ? (
        <View style={styles.loading}>
          <Text style={{ color: colors.t2, fontFamily: FONTS.sans, fontSize: 15 }}>
            No verses found for this chapter.
          </Text>
        </View>
      ) : parallelBible ? (
        <Pressable
          onPress={() => selected.size > 0 && setSelected(new Set())}
          style={styles.versesLines}
        >
          {verses.map((v) => {
            const hv = hmap[verseId(v.verse)];
            const isSel = selected.has(v.verse);
            const altText = altVersesMap[v.verse];
            return (
              <Pressable
                key={v.verse}
                onPress={() => toggleVerse(v.verse)}
                style={[
                  styles.parallelItem,
                  hv != null && { backgroundColor: HLS[hv] },
                  isSel && { backgroundColor: colors.hl },
                ]}
              >
                <Text
                  style={[
                    styles.verseLineItem,
                    {
                      color: colors.fg,
                      fontFamily: verseFont,
                      fontSize: fsPx,
                      lineHeight: fsPx * 1.75,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.red,
                      fontFamily: isSel ? FONTS.sansBold : verseFont,
                      fontSize: fsPx,
                    }}
                  >
                    {v.verse}{' '}
                  </Text>
                  {v.text}
                </Text>
                {!!altText && (
                  <Text
                    style={[
                      styles.verseLineItem,
                      {
                        color: colors.t2,
                        fontFamily: verseFont,
                        fontSize: fsPx * 0.92,
                        lineHeight: fsPx * 1.62,
                        marginTop: 4,
                      },
                    ]}
                  >
                    {altText}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </Pressable>
      ) : bibleLayout === 'flow' ? (
        <Pressable onPress={() => selected.size > 0 && setSelected(new Set())}>
          <Text
            style={[
              styles.verses,
              {
                color: colors.fg,
                fontFamily: verseFont,
                fontSize: fsPx,
                lineHeight: fsPx * 1.8,
              },
            ]}
          >
            {verses.map((v) => {
              const hv = hmap[verseId(v.verse)];
              const isSel = selected.has(v.verse);
              return (
                <Text
                  key={v.verse}
                  onPress={() => toggleVerse(v.verse)}
                  style={[
                    hv != null && { backgroundColor: HLS[hv] },
                    isSel && { backgroundColor: colors.hl },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.red,
                      fontFamily: isSel ? FONTS.sansBold : verseFont,
                      fontSize: fsPx,
                    }}
                  >
                    {v.verse}{' '}
                  </Text>
                  {v.text}{' '}
                </Text>
              );
            })}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={() => selected.size > 0 && setSelected(new Set())}
          style={styles.versesLines}
        >
          {verses.map((v) => {
            const hv = hmap[verseId(v.verse)];
            const isSel = selected.has(v.verse);
            return (
              <Text
                key={v.verse}
                onPress={() => toggleVerse(v.verse)}
                style={[
                  styles.verseLineItem,
                  {
                    color: colors.fg,
                    fontFamily: verseFont,
                    fontSize: fsPx,
                    lineHeight: fsPx * 1.8,
                  },
                  hv != null && { backgroundColor: HLS[hv] },
                  isSel && { backgroundColor: colors.hl },
                ]}
              >
                <Text
                  style={{
                    color: colors.red,
                    fontFamily: isSel ? FONTS.sansBold : verseFont,
                    fontSize: fsPx,
                  }}
                >
                  {v.verse}{' '}
                </Text>
                {v.text}
              </Text>
            );
          })}
        </Pressable>
      )}

      <View style={styles.pager}>
        {prevLoc ? (
          <Pressable
            onPress={() => navigateTo(prevLoc, 'prev')}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: colors.fill },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Icon name="back" size={16} color={colors.fg} strokeWidth={2} />
            <Text style={[styles.pillText, { color: colors.fg }]} numberOfLines={1}>
              {prevLoc.crossBook
                ? `${bookName(prevLoc.b, lang)} ${prevLoc.c}`
                : `${prevLoc.c}`}
            </Text>
          </Pressable>
        ) : (
          <View />
        )}

        {nextLoc ? (
          <Pressable
            onPress={() => navigateTo(nextLoc, 'next')}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: colors.red },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={[styles.pillText, { color: colors.onred }]} numberOfLines={1}>
              {nextLoc.crossBook
                ? `${bookName(nextLoc.b, lang)} ${nextLoc.c}`
                : `${nextLoc.c}`}
            </Text>
            <Icon name="next" size={16} color={colors.onred} strokeWidth={2} />
          </Pressable>
        ) : (
          <View />
        )}
      </View>

      <View style={[styles.footerDivider, { backgroundColor: colors.line }]} />
      <Text style={[styles.footerCopy, { color: colors.t2 }]}>
        {parallelBible
          ? 'Holy Bible · KJV & BSI Tamil (Public Domain)'
          : lang === 'ta'
            ? 'Tamil Holy Bible (BSI Public Domain)'
            : 'Holy Bible · King James Version (Public Domain)'}
      </Text>
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} {...panResponder.panHandlers}>
      <ScrollView
        ref={scrollRef}
        scrollEnabled={!isPinching}
        contentContainerStyle={[
          styles.container,
          {
            maxWidth: maxContainerWidth,
            paddingHorizontal: isTablet ? 28 : 20,
            paddingTop: insets.top + 6,
            paddingBottom: insets.bottom + (isTablet ? 104 : 48),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title=""
          showBack
          onBack={back}
          showAa
          onAa={() => push({ s: 'readset' })}
        />

        <Animated.View
          style={{
            transform: [{ translateX: pageX }, { scale: pageScale }],
            opacity: pageOpacity,
          }}
        >
          {isTablet ? (
            <View
              style={[
                styles.paperCard,
                cardSurface,
                {
                  paddingHorizontal: isWideTablet ? 48 : 38,
                  paddingVertical: isWideTablet ? 36 : 30,
                },
              ]}
            >
              {chapterContent}
            </View>
          ) : (
            <View style={styles.phoneBody}>{chapterContent}</View>
          )}
        </Animated.View>
      </ScrollView>

      <VerseActionBar
        visible={selected.size > 0}
        refText={formattedRef}
        allBookmarked={allBookmarked}
        onHighlight={handleHighlight}
        onShare={handleShare}
        onBookmark={handleBookmark}
        onClose={() => setSelected(new Set())}
      />
      {isPinching && (
        <View
          pointerEvents="none"
          style={[
            styles.zoomBadge,
            { backgroundColor: colors.surf, top: insets.top + 12 },
          ]}
        >
          <Text style={[styles.zoomBadgeText, { color: colors.fg }]}>
            {Math.round(fontSize * 100)}%
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
  paperCard: {
    borderRadius: 22,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
  },
  phoneBody: {
    marginTop: 4,
  },
  chapterTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  chapterHeading: {
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  swipeHint: {
    fontFamily: FONTS.sans,
    fontSize: 12,
  },
  loading: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  verses: {
    marginTop: 18,
  },
  versesLines: {
    marginTop: 18,
    gap: 10,
  },
  verseLineItem: {
    borderRadius: 4,
  },
  parallelItem: {
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  pager: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 28,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 16,
    maxWidth: '48%',
  },
  pillText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 14,
  },
  footerDivider: {
    height: StyleSheet.hairlineWidth,
    marginTop: 28,
    marginBottom: 14,
  },
  footerCopy: {
    fontFamily: FONTS.sans,
    fontStyle: 'italic',
    fontSize: 12.5,
    textAlign: 'center',
  },
  zoomBadge: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
  },
  zoomBadgeText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 13,
  },
});
