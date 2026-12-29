import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { DOCTRINES_EN, DOCTRINES_TA } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

export const DoctrineScreen: React.FC = () => {
  const { colors, fontSize, back } = useApp();
  const insets = useSafeAreaInsets();
  const [langMode, setLangMode] = useState<'en' | 'ta'>('en');
  const cardSurface = getCardSurface(colors);

  const isTamil = langMode === 'ta';
  const doctrines = isTamil ? DOCTRINES_TA : DOCTRINES_EN;
  const fsPx = fontSize * 15;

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
      <ScreenHeader title="Doc" dimTitle="trine" showBack onBack={back} />

      <View style={[styles.seg, { backgroundColor: colors.fill }]}>
        <Pressable
          onPress={() => setLangMode('en')}
          style={[
            styles.segBtn,
            langMode === 'en' && [
              styles.segBtnOn,
              { backgroundColor: colors.surf },
            ],
          ]}
        >
          <Text
            style={[
              styles.segText,
              { color: langMode === 'en' ? colors.fg : colors.t2 },
              langMode === 'en' && { fontFamily: FONTS.sansSemi },
            ]}
          >
            English
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setLangMode('ta')}
          style={[
            styles.segBtn,
            langMode === 'ta' && [
              styles.segBtnOn,
              { backgroundColor: colors.surf },
            ],
          ]}
        >
          <Text
            style={[
              styles.segText,
              { color: langMode === 'ta' ? colors.fg : colors.t2 },
              langMode === 'ta' && { fontFamily: FONTS.sansSemi },
            ]}
          >
            தமிழ்
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionHeading, { color: colors.fg }]}>
        {isTamil
          ? 'இரட்சணிய சேனையின் 11 கோட்பாடுகள்'
          : 'The 11 Articles of Faith'}
      </Text>

      <View style={[styles.groupCard, cardSurface]}>
        {doctrines.map((text, i) => {
          const isLast = i === doctrines.length - 1;
          return (
            <View key={i}>
              <View style={styles.rowInner}>
                <Text style={[styles.num, { color: colors.red }]}>{i + 1}.</Text>
                <Text
                  style={[
                    styles.body,
                    {
                      color: colors.fg,
                      fontFamily: FONTS.serif,
                      fontSize: fsPx,
                      lineHeight: fsPx * 1.62,
                    },
                  ]}
                >
                  {text}
                </Text>
              </View>
              {!isLast && (
                <View style={[styles.divider, { backgroundColor: colors.line }]} />
              )}
            </View>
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
  seg: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    marginTop: 16,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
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
    fontSize: 13.5,
  },
  sectionHeading: {
    fontFamily: FONTS.sansBold,
    fontSize: 20,
    letterSpacing: -0.3,
    marginTop: 20,
    marginBottom: 14,
  },
  groupCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  num: {
    width: 28,
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 44,
  },
});
