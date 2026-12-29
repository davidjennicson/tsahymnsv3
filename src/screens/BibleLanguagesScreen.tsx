import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { LANG_LABELS, LANGS, LangCode } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

export const BibleLanguagesScreen: React.FC = () => {
  const { colors, lang, setLang, push, back } = useApp();
  const insets = useSafeAreaInsets();
  const cardSurface = getCardSurface(colors);

  const handleSelect = (code: LangCode) => {
    setLang(code);
    push({ s: 'books' });
  };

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
      <ScreenHeader title="Holy " dimTitle="Bible" showBack onBack={back} />

      <Text style={[styles.eyebrow, { color: colors.t2 }]}>
        CHOOSE A TRANSLATION
      </Text>

      <View style={[styles.groupCard, cardSurface]}>
        {LANGS.map((item, idx) => {
          const isSelected = item.c === lang;
          const isLast = idx === LANGS.length - 1;
          return (
            <Pressable
              key={item.c}
              onPress={() => handleSelect(item.c)}
              style={({ pressed }) => [
                styles.row,
                pressed && { opacity: 0.6 },
              ]}
            >
              <View style={styles.rowInner}>
                <View style={styles.rowTextWrap}>
                  <Text
                    style={[
                      styles.rowText,
                      { color: isSelected ? colors.red : colors.fg },
                    ]}
                  >
                    {item.n}
                  </Text>
                  <Text style={[styles.rowSub, { color: colors.t2 }]}>
                    {LANG_LABELS[item.c]}
                  </Text>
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
    paddingVertical: 14,
    paddingRight: 16,
  },
  rowTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  rowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16.5,
  },
  rowSub: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
