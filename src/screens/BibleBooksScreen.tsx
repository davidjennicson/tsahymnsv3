import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { bookName, BOOKS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS, getCardSurface } from '../theme';

export const BibleBooksScreen: React.FC = () => {
  const { colors, lang, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const { width, isTablet, isWideTablet } = useResponsive();
  const [query, setQuery] = useState('');
  const [testament, setTestament] = useState<'ot' | 'nt'>('ot');
  const cardSurface = getCardSurface(colors);

  const maxContainerWidth = isWideTablet ? 1080 : isTablet ? 860 : 640;
  const hPad = isTablet ? 28 : 16;
  const cols = isWideTablet ? 5 : isTablet ? 4 : width >= 600 ? 3 : 2;
  const gap = isTablet ? 12 : 10;
  const innerWidth = Math.min(width, maxContainerWidth) - hPad * 2;
  const tileWidth = Math.floor((innerWidth - gap * (cols - 1)) / cols);
  const trimmed = query.trim().toLowerCase();

  const items = useMemo(() => {
    const list = BOOKS.map((b, idx) => ({
      idx,
      name: bookName(idx, lang),
      chapters: b.c,
    }));
    if (trimmed) {
      return list.filter((item) => item.name.toLowerCase().includes(trimmed));
    }
    return testament === 'ot' ? list.slice(0, 39) : list.slice(39);
  }, [lang, testament, trimmed]);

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
      <ScreenHeader title="Holy " dimTitle="Bible" showBack onBack={back} />

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={lang === 'ta' ? 'புத்தகங்களைத் தேடு' : 'Search books'}
        placeholderTextColor={colors.t2}
        style={[
          styles.search,
          { backgroundColor: colors.fill, color: colors.fg },
        ]}
        clearButtonMode="while-editing"
      />

      {!trimmed && (
        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
          <Pressable
            onPress={() => setTestament('ot')}
            style={[
              styles.segBtn,
              testament === 'ot' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                testament === 'ot' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              {lang === 'ta' ? 'பழைய ஏற்பாடு' : 'Old Testament'}{' '}
              <Text style={[styles.segCount, { color: colors.t2 }]}>39</Text>
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTestament('nt')}
            style={[
              styles.segBtn,
              testament === 'nt' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                testament === 'nt' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              {lang === 'ta' ? 'புதிய ஏற்பாடு' : 'New Testament'}{' '}
              <Text style={[styles.segCount, { color: colors.t2 }]}>27</Text>
            </Text>
          </Pressable>
        </View>
      )}

      {items.length === 0 ? (
        <View style={[styles.note, cardSurface]}>
          <Text style={[styles.noteText, { color: colors.t2 }]}>
            No books match your search.
          </Text>
        </View>
      ) : (
        <View style={[styles.tiles, { gap }]}>
          {items.map((item) => (
            <Pressable
              key={item.idx}
              onPress={() => push({ s: 'chapters', b: item.idx })}
              style={({ pressed }) => [
                styles.tile,
                cardSurface,
                { width: tileWidth },
                pressed && { opacity: 0.72, transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={[styles.tileName, { color: colors.fg }]}>
                {item.name}
              </Text>
              <Text style={[styles.tileChaps, { color: colors.t2 }]}>
                {item.chapters}{' '}
                {lang === 'ta'
                  ? item.chapters === 1
                    ? 'அதிகாரம்'
                    : 'அதிகாரங்கள்'
                  : item.chapters === 1
                    ? 'chapter'
                    : 'chapters'}
              </Text>
            </Pressable>
          ))}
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
  search: {
    marginTop: 14,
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
    marginTop: 12,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 8,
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
  segCount: {
    fontFamily: FONTS.sans,
    fontSize: 12,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  tile: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    minHeight: 74,
    justifyContent: 'space-between',
    gap: 10,
  },
  tileName: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15.5,
    lineHeight: 19,
    letterSpacing: -0.2,
  },
  tileChaps: {
    fontFamily: FONTS.sans,
    fontSize: 12,
  },
  note: {
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
  },
  noteText: {
    fontFamily: FONTS.sans,
    fontSize: 15,
  },
});
