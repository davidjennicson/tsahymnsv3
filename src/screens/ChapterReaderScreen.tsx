import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { FONTS, HLS } from '../theme';
import { BookmarkItem, VerseRow } from '../types';

interface ChapterReaderScreenProps {
  bookIdx: number;
  chapter: number;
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
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [verses, setVerses] = useState<VerseRow[] | null>(null);
  const [altVersesMap, setAltVersesMap] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const book = BOOKS[bookIdx];
  const localizedBook = bookName(bookIdx, lang);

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
  const verseFont = FONTS.serif;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 48,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title={`${localizedBook} `}
          dimTitle={`${chapter}`}
          showBack
          onBack={back}
          showAa
          onAa={() => push({ s: 'readset' })}
        />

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
                      style={[
                        styles.sup,
                        {
                          color: colors.red,
                          fontFamily: isSel ? FONTS.sansBold : verseFont,
                          fontSize: fsPx,
                        },
                      ]}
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
                    style={[
                      styles.sup,
                      {
                        color: colors.red,
                        fontFamily: isSel ? FONTS.sansBold : verseFont,
                        fontSize: fsPx,
                      },
                    ]}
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
          {chapter > 1 ? (
            <Pressable
              onPress={() => swap({ s: 'chapter', b: bookIdx, c: chapter - 1 })}
              style={[styles.pill, { backgroundColor: colors.fill }]}
            >
              <Icon name="back" size={16} color={colors.fg} strokeWidth={2} />
              <Text style={[styles.pillText, { color: colors.fg }]}>
                {chapter - 1}
              </Text>
            </Pressable>
          ) : (
            <View />
          )}

          {chapter < book.c ? (
            <Pressable
              onPress={() => swap({ s: 'chapter', b: bookIdx, c: chapter + 1 })}
              style={[styles.pill, { backgroundColor: colors.red }]}
            >
              <Text style={[styles.pillText, { color: colors.onred }]}>
                {chapter + 1}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  loading: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  verses: {
    marginTop: 20,
    fontFamily: FONTS.serif,
  },
  versesLines: {
    marginTop: 20,
    gap: 10,
  },
  verseLineItem: {
    fontFamily: FONTS.serif,
    borderRadius: 4,
  },
  parallelItem: {
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  sup: {},
  pager: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 16,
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
});
