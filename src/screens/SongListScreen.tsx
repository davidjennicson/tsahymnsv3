import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { SONGBOOKS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import {
  getSongSummariesInCollection,
  searchSongs,
  searchSongsByLyrics,
} from '../db/queries';
import { FONTS, getCardSurface } from '../theme';
import { SongCollectionKey, SongSummaryRow } from '../types';
import {
  buildFuzzyIndex,
  FuzzyIndexCache,
  searchFuzzyIndex,
} from '../utils/tamilFuzzySearch';

const fuzzyCacheByCollection: Partial<
  Record<SongCollectionKey, FuzzyIndexCache<SongSummaryRow>>
> = {};

const allSongsCacheByCollection: Partial<
  Record<SongCollectionKey, SongSummaryRow[]>
> = {};

// Extract first Tamil grapheme cluster (base char + combining vowel mark/pulli)
function getTamilStartingCluster(str: string): string {
  const trimmed = str.trim();
  if (!trimmed) return '';
  const chars = [...trimmed];
  let cluster = chars[0];
  if (chars.length > 1 && /[\u0B82\u0BBE-\u0BCD\u0BD7]/.test(chars[1])) {
    cluster += chars[1];
  }
  return cluster;
}

interface SongListScreenProps {
  collectionIdx: number;
}

export const SongListScreen: React.FC<SongListScreenProps> = ({
  collectionIdx,
}) => {
  const db = useSQLiteContext();
  const { colors, songLangMode, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const { width, isTablet, isWideTablet } = useResponsive();
  const maxContainerWidth = isWideTablet ? 1080 : isTablet ? 860 : 640;
  const hPad = isTablet ? 28 : 16;
  const sb = SONGBOOKS[collectionIdx];
  const cardSurface = getCardSurface(colors);
  const isTcs = sb.k === 'tcs';

  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(200);
  const [rows, setRows] = useState<SongSummaryRow[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [fuzzyReady, setFuzzyReady] = useState(
    Boolean(fuzzyCacheByCollection[sb.k])
  );

  // Tamil Christian Songs letter grid state
  const [letterTab, setLetterTab] = useState<'ta' | 'en'>('ta');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [browseAll, setBrowseAll] = useState(false);

  useEffect(() => {
    setLimit(200);
  }, [query, collectionIdx, selectedLetter]);

  // Build lightweight title/number/Tanglish fuzzy index once per Tamil collection
  useEffect(() => {
    if (!sb.tamil) return;
    if (fuzzyCacheByCollection[sb.k] && allSongsCacheByCollection[sb.k]) {
      setFuzzyReady(true);
      return;
    }
    let active = true;
    getSongSummariesInCollection(db, sb.k)
      .then((allRows) => {
        if (!active) return;
        allSongsCacheByCollection[sb.k] = allRows;
        fuzzyCacheByCollection[sb.k] = buildFuzzyIndex(
          allRows,
          (r) => r.title_ta || r.title_en,
          (r) => r.title_en,
          (r) => r.num,
          () => ''
        );
        setFuzzyReady(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [db, sb.k, sb.tamil]);

  // Compute Tamil & English starting letters for TCS grid
  const { tamilLetters, englishLetters } = useMemo(() => {
    if (!isTcs || !fuzzyReady) return { tamilLetters: [], englishLetters: [] };
    const all = allSongsCacheByCollection[sb.k] || [];
    const taSet = new Set<string>();
    const enSet = new Set<string>();

    for (const s of all) {
      if (s.title_ta) {
        const c = getTamilStartingCluster(s.title_ta);
        if (c && /[\u0B80-\u0BFF]/.test(c)) taSet.add(c);
      }
      if (s.title_en) {
        const first = s.title_en.trim().charAt(0).toUpperCase();
        if (first && /^[A-Z]$/.test(first)) enSet.add(first);
      }
    }

    return {
      tamilLetters: Array.from(taSet).sort((a, b) => a.localeCompare(b, 'ta')),
      englishLetters: Array.from(enSet).sort(),
    };
  }, [isTcs, fuzzyReady, sb.k]);

  const trimmedQuery = query.trim();
  const showLetterGrid =
    isTcs && trimmedQuery.length === 0 && !selectedLetter && !browseAll;

  // Instant <1ms fuzzy search or letter filtering
  const fuzzyResult = useMemo(() => {
    if (!sb.tamil || !fuzzyReady) return null;

    if (trimmedQuery.length > 0) {
      const cache = fuzzyCacheByCollection[sb.k];
      if (!cache) return null;
      return searchFuzzyIndex(query, cache, limit);
    }

    if (isTcs && selectedLetter) {
      const all = allSongsCacheByCollection[sb.k] || [];
      const filtered = all.filter((s) => {
        if (letterTab === 'ta') {
          return getTamilStartingCluster(s.title_ta) === selectedLetter;
        }
        return s.title_en.trim().toUpperCase().startsWith(selectedLetter);
      });
      return {
        rows: filtered.slice(0, limit),
        hasMore: filtered.length > limit,
      };
    }

    const cache = fuzzyCacheByCollection[sb.k];
    if (!cache) return null;
    return searchFuzzyIndex('', cache, limit);
  }, [sb.tamil, sb.k, fuzzyReady, trimmedQuery, query, limit, isTcs, selectedLetter, letterTab]);

  useEffect(() => {
    if (fuzzyResult) {
      setRows(fuzzyResult.rows);
      setHasMore(fuzzyResult.hasMore);

      if (trimmedQuery.length >= 3 && fuzzyResult.rows.length < 30) {
        let active = true;
        searchSongsByLyrics(db, sb.k, trimmedQuery, 40)
          .then((lyricHits) => {
            if (!active || lyricHits.length === 0) return;
            const seen = new Set(fuzzyResult.rows.map((r) => r.id));
            const extra = lyricHits.filter((r) => !seen.has(r.id));
            if (extra.length > 0) {
              setRows([...fuzzyResult.rows, ...extra]);
            }
          })
          .catch(() => {});
        return () => {
          active = false;
        };
      }
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      searchSongs(db, sb.k, query, limit)
        .then((res) => {
          if (active) {
            setRows(res.rows);
            setHasMore(res.hasMore);
          }
        })
        .catch(() => {
          if (active) {
            setRows([]);
            setHasMore(false);
          }
        });
    }, 40);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [db, sb.k, query, trimmedQuery, limit, fuzzyResult]);

  const handleBack = () => {
    if (isTcs && (selectedLetter || browseAll) && trimmedQuery.length === 0) {
      setSelectedLetter(null);
      setBrowseAll(false);
      return;
    }
    back();
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: SongSummaryRow;
    index: number;
  }) => {
    const primary =
      sb.tamil && songLangMode === 'ta' && item.title_ta
        ? item.title_ta
        : item.title_en;
    const secondary = sb.tamil
      ? primary === item.title_en
        ? item.title_ta
        : item.title_en
      : '';
    const isFirst = index === 0;
    const isLast = rows ? index === rows.length - 1 : false;

    return (
      <Pressable
        onPress={() => push({ s: 'song', k: collectionIdx, i: item.idx })}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: colors.surf },
          isFirst && styles.rowFirst,
          isLast && styles.rowLast,
          pressed && { opacity: 0.6 },
        ]}
      >
        <View style={styles.rowInner}>
          {sb.k !== 'tcs' && (
            <Text style={[styles.sn, { color: colors.red }]}>{item.num}</Text>
          )}
          <View style={styles.stWrap}>
            <Text style={[styles.st, { color: colors.fg }]}>{primary}</Text>
            {!!secondary && (
              <Text style={[styles.ss, { color: colors.t2 }]}>{secondary}</Text>
            )}
            {sb.k === 'tsa' && !!item.author && (
              <Text style={[styles.ss, { color: colors.t3 }]}>{item.author}</Text>
            )}
          </View>
          <Icon name="next" size={15} color={colors.t3} strokeWidth={2.2} />
        </View>
        {!isLast && (
          <View style={[styles.divider, { backgroundColor: colors.line }]} />
        )}
      </Pressable>
    );
  };

  const headerTitle =
    isTcs && selectedLetter && trimmedQuery.length === 0
      ? `${sb.n} · ${selectedLetter}`
      : sb.n;

  const listHeader = (
    <View>
      <ScreenHeader title={headerTitle} showBack onBack={handleBack} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={
          sb.tamil
            ? 'Search number, Tamil, Tanglish, or lyrics'
            : 'Search by number or title'
        }
        placeholderTextColor={colors.t2}
        style={[
          styles.search,
          { backgroundColor: colors.fill, color: colors.fg },
        ]}
        clearButtonMode="while-editing"
      />
    </View>
  );

  const listFooter = hasMore ? (
    <View style={styles.moreWrap}>
      <Pressable
        onPress={() => setLimit((prev) => prev + 300)}
        style={({ pressed }) => [
          styles.moreBtn,
          cardSurface,
          pressed && { opacity: 0.65 },
        ]}
      >
        <Text style={[styles.moreText, { color: colors.red }]}>Show more</Text>
      </Pressable>
    </View>
  ) : null;

  if (rows === null || (isTcs && !fuzzyReady)) {
    return (
      <View
        style={[
          styles.container,
          {
            flex: 1,
            maxWidth: maxContainerWidth,
            paddingHorizontal: hPad,
            backgroundColor: colors.bg,
            paddingTop: insets.top + 4,
          },
        ]}
      >
        {listHeader}
        <View style={styles.loading}>
          <ActivityIndicator color={colors.red} />
        </View>
      </View>
    );
  }

  if (showLetterGrid) {
    const letters = letterTab === 'ta' ? tamilLetters : englishLetters;
    const cols = isWideTablet ? 12 : isTablet ? 10 : width >= 600 ? 8 : 5;
    const gap = isTablet ? 10 : 8;
    const innerWidth = Math.min(width, maxContainerWidth) - hPad * 2;
    const tileSize = Math.floor((innerWidth - gap * (cols - 1)) / cols);

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={[
          styles.container,
          {
            maxWidth: maxContainerWidth,
            paddingHorizontal: hPad,
            paddingTop: insets.top + 4,
            paddingBottom: insets.bottom + 104,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {listHeader}

        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
          <Pressable
            onPress={() => setLetterTab('ta')}
            style={[
              styles.segBtn,
              letterTab === 'ta' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                letterTab === 'ta' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              தமிழ்
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setLetterTab('en')}
            style={[
              styles.segBtn,
              letterTab === 'en' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                letterTab === 'en' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              English A–Z
            </Text>
          </Pressable>
        </View>

        <View style={[styles.letterGrid, { gap }]}>
          {letters.map((letter) => (
            <Pressable
              key={letter}
              onPress={() => setSelectedLetter(letter)}
              style={({ pressed }) => [
                styles.letterTile,
                cardSurface,
                { width: tileSize, height: tileSize },
                pressed && {
                  backgroundColor: colors.red,
                  transform: [{ scale: 0.96 }],
                },
              ]}
            >
              {({ pressed }) => (
                <Text
                  style={[
                    styles.letterText,
                    { color: pressed ? colors.onred : colors.fg },
                  ]}
                >
                  {letter}
                </Text>
              )}
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setBrowseAll(true)}
          style={({ pressed }) => [
            styles.browseAllBtn,
            cardSurface,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={[styles.browseAllText, { color: colors.red }]}>
            Browse all {allSongsCacheByCollection[sb.k]?.length || ''} songs
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          maxWidth: maxContainerWidth,
          paddingHorizontal: hPad,
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 104,
        },
      ]}
      data={rows}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      ListHeaderComponent={listHeader}
      ListFooterComponent={listFooter ?? undefined}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  search: {
    marginTop: 14,
    marginBottom: 14,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    fontFamily: FONTS.sans,
    fontSize: 16,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 9,
    padding: 2,
    marginBottom: 14,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
  },
  segBtnOn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  letterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  letterTile: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 18,
  },
  browseAllBtn: {
    marginTop: 18,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  browseAllText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15,
  },
  row: {
    paddingLeft: 16,
  },
  rowFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  rowLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingRight: 16,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  sn: {
    minWidth: 44,
    fontFamily: FONTS.sansSemi,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  stWrap: {
    flex: 1,
    paddingRight: 10,
  },
  st: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    lineHeight: 21,
  },
  ss: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    marginTop: 2,
  },
  moreWrap: {
    alignItems: 'center',
    marginTop: 16,
  },
  moreBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  moreText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 14.5,
  },
  loading: {
    paddingVertical: 40,
    alignItems: 'center',
  },
});
