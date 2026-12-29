import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { useSQLiteContext } from 'expo-sqlite';
import { FontPicker } from '../components/FontPicker';
import { ScreenHeader } from '../components/ScreenHeader';
import { LANGS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { getChapterVerses } from '../db/queries';
import { FONTS, getCardSurface, getReadingFontFamily, HLS } from '../theme';

export const ReadingSettingsScreen: React.FC = () => {
  const db = useSQLiteContext();
  const {
    colors,
    lang,
    setLang,
    fontSize,
    setFontSize,
    readingFont,
    setReadingFont,
    bibleLayout,
    setBibleLayout,
    parallelBible,
    setParallelBible,
    back,
  } = useApp();
  const insets = useSafeAreaInsets();
  const [samples, setSamples] = useState<string[]>([
    'The LORD is my shepherd; I shall not want.',
    'He maketh me to lie down in green pastures: he leadeth me beside the still waters.',
  ]);
  const [altSample, setAltSample] = useState<string>(
    'கர்த்தர் என் மேய்ப்பராயிருக்கிறார்; நான் தாழ்ச்சியடையேன்.'
  );
  const cardSurface = getCardSurface(colors);

  useEffect(() => {
    let active = true;
    const otherLang = lang === 'ta' ? 'en' : 'ta';
    Promise.all([
      getChapterVerses(db, lang, 18, 23),
      getChapterVerses(db, otherLang, 18, 23),
    ])
      .then(([primaryRows, altRows]) => {
        if (!active) return;
        if (primaryRows.length >= 2) {
          setSamples([primaryRows[0].text, primaryRows[1].text]);
        }
        if (altRows.length >= 1) {
          setAltSample(altRows[0].text);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [db, lang]);

  const fsPx = fontSize * 16;
  const verseFont = getReadingFontFamily(readingFont);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 40,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Reading" showBack onBack={back} />

      <Text style={[styles.grp, { color: colors.t2 }]}>LANGUAGE</Text>
      <View style={[styles.seg, { backgroundColor: colors.fill }]}>
        {LANGS.map((l) => {
          const isOn = l.c === lang;
          return (
            <Pressable
              key={l.c}
              onPress={() => setLang(l.c)}
              style={[
                styles.segBtn,
                isOn && [styles.segBtnOn, { backgroundColor: colors.surf }],
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: colors.fg },
                  isOn && { fontFamily: FONTS.sansSemi },
                ]}
              >
                {l.n}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.grp, { color: colors.t2 }]}>BILINGUAL PARALLEL</Text>
      <View style={[styles.switchCard, cardSurface]}>
        <View style={styles.switchTextWrap}>
          <Text style={[styles.switchTitle, { color: colors.fg }]}>
            English & Tamil Parallel
          </Text>
          <Text style={[styles.switchSub, { color: colors.t2 }]}>
            Show both translations together per verse
          </Text>
        </View>
        <Switch
          value={parallelBible}
          onValueChange={setParallelBible}
          trackColor={{ false: colors.fill, true: colors.red }}
          thumbColor="#FFFFFF"
        />
      </View>

      {!parallelBible && (
        <>
          <Text style={[styles.grp, { color: colors.t2 }]}>LAYOUT</Text>
          <View style={[styles.seg, { backgroundColor: colors.fill }]}>
            <Pressable
              onPress={() => setBibleLayout('flow')}
              style={[
                styles.segBtn,
                bibleLayout === 'flow' && [
                  styles.segBtnOn,
                  { backgroundColor: colors.surf },
                ],
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: colors.fg },
                  bibleLayout === 'flow' && { fontFamily: FONTS.sansSemi },
                ]}
              >
                Paragraph
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setBibleLayout('lines')}
              style={[
                styles.segBtn,
                bibleLayout === 'lines' && [
                  styles.segBtnOn,
                  { backgroundColor: colors.surf },
                ],
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: colors.fg },
                  bibleLayout === 'lines' && { fontFamily: FONTS.sansSemi },
                ]}
              >
                Verse by verse
              </Text>
            </Pressable>
          </View>
        </>
      )}

      <Text style={[styles.grp, { color: colors.t2 }]}>FONT</Text>
      <View style={[styles.sliderCard, cardSurface]}>
        <FontPicker value={readingFont} onChange={setReadingFont} />
      </View>

      <Text style={[styles.grp, { color: colors.t2 }]}>TEXT SIZE</Text>
      <View style={[styles.sliderCard, cardSurface]}>
        <View style={styles.sliderRow}>
          <Text style={[styles.smallA, { color: colors.t2 }]}>A</Text>
          <Slider
            style={styles.slider}
            minimumValue={0.95}
            maximumValue={1.7}
            step={0.05}
            value={fontSize}
            onValueChange={setFontSize}
            minimumTrackTintColor={colors.red}
            maximumTrackTintColor={colors.fill}
            thumbTintColor={colors.red}
          />
          <Text style={[styles.bigA, { color: colors.t2 }]}>A</Text>
        </View>
      </View>

      <View style={[styles.preview, cardSurface]}>
        {parallelBible ? (
          <View style={styles.linesPreview}>
            <View style={{ backgroundColor: HLS[0], borderRadius: 4, padding: 2 }}>
              <Text
                style={[
                  styles.previewText,
                  {
                    color: colors.fg,
                    fontFamily: verseFont,
                    fontSize: fsPx,
                    lineHeight: fsPx * 1.7,
                  },
                ]}
              >
                <Text style={{ color: colors.red, fontFamily: verseFont, fontSize: fsPx }}>
                  1{' '}
                </Text>
                {samples[0]}
              </Text>
              <Text
                style={[
                  styles.previewText,
                  {
                    color: colors.t2,
                    fontFamily: verseFont,
                    fontSize: fsPx * 0.92,
                    lineHeight: fsPx * 1.6,
                    marginTop: 4,
                  },
                ]}
              >
                {altSample}
              </Text>
            </View>
          </View>
        ) : bibleLayout === 'flow' ? (
          <Text
            style={[
              styles.previewText,
              {
                color: colors.fg,
                fontFamily: verseFont,
                fontSize: fsPx,
                lineHeight: fsPx * 1.8,
              },
            ]}
          >
            <Text style={{ backgroundColor: HLS[0] }}>
              <Text style={{ color: colors.red, fontFamily: verseFont, fontSize: fsPx }}>
                1{' '}
              </Text>
              {samples[0]}{' '}
            </Text>
            <Text>
              <Text style={{ color: colors.red, fontFamily: verseFont, fontSize: fsPx }}>
                2{' '}
              </Text>
              {samples[1]}
            </Text>
          </Text>
        ) : (
          <View style={styles.linesPreview}>
            {samples.map((text, idx) => (
              <Text
                key={idx}
                style={[
                  styles.previewText,
                  {
                    color: colors.fg,
                    fontFamily: verseFont,
                    fontSize: fsPx,
                    lineHeight: fsPx * 1.8,
                  },
                  idx === 0 && { backgroundColor: HLS[0] },
                ]}
              >
                <Text style={{ color: colors.red, fontFamily: verseFont, fontSize: fsPx }}>
                  {idx + 1}{' '}
                </Text>
                {text}
              </Text>
            ))}
          </View>
        )}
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
  grp: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
    marginTop: 22,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 9,
    padding: 2,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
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
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15.5,
  },
  switchSub: {
    fontFamily: FONTS.sans,
    fontSize: 12.5,
    marginTop: 2,
  },
  sliderCard: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  smallA: {
    fontFamily: FONTS.sans,
    fontSize: 14,
  },
  bigA: {
    fontFamily: FONTS.sans,
    fontSize: 24,
  },
  slider: {
    flex: 1,
    height: 36,
  },
  preview: {
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
  },
  linesPreview: {
    gap: 10,
  },
  previewText: {
    fontFamily: FONTS.hedvigSerif,
  },
});
