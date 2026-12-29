import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { bookName, BOOKS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

interface ChaptersGridScreenProps {
  bookIdx: number;
}

export const ChaptersGridScreen: React.FC<ChaptersGridScreenProps> = ({
  bookIdx,
}) => {
  const { colors, lang, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const book = BOOKS[bookIdx];
  const title = bookName(bookIdx, lang);
  const cardSurface = getCardSurface(colors);

  const cols = width >= 600 ? 7 : 5;
  const gap = 8;
  const innerWidth = Math.min(width, 640) - 32;
  const tileSize = Math.floor((innerWidth - gap * (cols - 1)) / cols);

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
      <ScreenHeader title={title} showBack onBack={back} />

      <View style={[styles.grid, { gap }]}>
        {Array.from({ length: book.c }, (_, i) => {
          const ch = i + 1;
          return (
            <Pressable
              key={ch}
              onPress={() => push({ s: 'chapter', b: bookIdx, c: ch })}
              style={({ pressed }) => [
                styles.numBtn,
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
                    styles.numText,
                    { color: pressed ? colors.onred : colors.fg },
                  ]}
                >
                  {ch}
                </Text>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
  },
  numBtn: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
  },
});
