import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { captureRef } from 'react-native-view-shot';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { bookName, LangCode } from '../constants/data';
import { useApp } from '../context/AppContext';
import { getVersesByNumbers } from '../db/queries';
import { FONTS, getCardSurface } from '../theme';
import { generateScientificGradient } from '../utils/poster';

const TSA_LOGO = require('../../assets/tsa-logo.png');
const POSTER_TEXTURE = require('../../assets/poster-texture.jpg');

type PosterLangMode = 'en' | 'ta' | 'both';
type PosterRatio = '9:16' | '1:1' | '16:9';
type EnglishFontChoice = 'inter' | 'hedvig' | 'gambarino';
type TamilFontChoice = 'anek' | 'notoSerif' | 'notoSans';

const RATIO_OPTIONS: { value: PosterRatio; label: string }[] = [
  { value: '9:16', label: '9:16 · Story' },
  { value: '1:1', label: '1:1 · Square' },
  { value: '16:9', label: '16:9 · Wide' },
];

const EN_FONT_OPTIONS: { value: EnglishFontChoice; label: string }[] = [
  { value: 'inter', label: 'Inter' },
  { value: 'hedvig', label: 'Hedvig Letters Serif' },
  { value: 'gambarino', label: 'Gambarino' },
];

const EN_FONT_SHORT: Record<EnglishFontChoice, string> = {
  inter: 'Inter',
  hedvig: 'Hedvig',
  gambarino: 'Gambarino',
};

const TA_FONT_OPTIONS: { value: TamilFontChoice; label: string }[] = [
  { value: 'anek', label: 'Anek Tamil' },
  { value: 'notoSerif', label: 'Noto Serif Tamil' },
  { value: 'notoSans', label: 'Noto Sans Tamil' },
];

const TA_FONT_SHORT: Record<TamilFontChoice, string> = {
  anek: 'Anek',
  notoSerif: 'Noto Serif',
  notoSans: 'Noto Sans',
};

interface PosterShareScreenProps {
  text: string;
  refText: string;
  label: string;
  bookIdx?: number;
  chapter?: number;
  verseNums?: number[];
  sourceLang?: LangCode;
}

function formatVerseRange(nums: number[]): string {
  const sorted = [...nums].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(j > i ? `${sorted[i]}–${sorted[j]}` : `${sorted[i]}`);
    i = j + 1;
  }
  return parts.join(', ');
}

function computeSwissFontSize(
  textContent: string,
  boxWidth: number,
  boxHeight: number,
  isBilingual: boolean,
  isLandscape: boolean
): number {
  const trimmed = textContent.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 1;
  const chars = trimmed.length || 1;
  const maxFs = isLandscape ? 21 : 32;
  const minFs = 10.5;
  const lineHeightRatio = 1.12;

  const effectiveChars = chars + words * 0.45 + (isBilingual ? 24 : 0);

  for (let fs = maxFs; fs >= minFs; fs -= 0.5) {
    const avgCharWidth = fs * 0.53;
    const charsPerLine = Math.max(10, Math.floor(boxWidth / avgCharWidth));
    const lines = Math.ceil(effectiveChars / charsPerLine);
    const neededH = lines * fs * lineHeightRatio;
    if (neededH <= boxHeight) {
      return fs;
    }
  }
  return minFs;
}

export const PosterShareScreen: React.FC<PosterShareScreenProps> = ({
  text,
  refText,
  label,
  bookIdx,
  chapter,
  verseNums,
  sourceLang,
}) => {
  const db = useSQLiteContext();
  const { colors, back, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const [bgColors, setBgColors] = useState<[string, string, string, string]>(() =>
    generateScientificGradient()
  );

  const [ratio, setRatio] = useState<PosterRatio>('9:16');
  const [posterLang, setPosterLang] = useState<PosterLangMode>('both');
  const [enFont, setEnFont] = useState<EnglishFontChoice>('inter');
  const [taFont, setTaFont] = useState<TamilFontChoice>('anek');
  const [openMenu, setOpenMenu] = useState<'ratio' | 'enFont' | 'taFont' | null>(null);

  const [enText, setEnText] = useState<string>(sourceLang === 'en' ? text : '');
  const [taText, setTaText] = useState<string>(sourceLang === 'ta' ? text : '');
  const posterRef = useRef<React.ComponentRef<typeof View>>(null);

  const randomizeColor = () => {
    setBgColors(generateScientificGradient());
  };

  const canBilingual =
    bookIdx !== undefined &&
    chapter !== undefined &&
    verseNums !== undefined &&
    verseNums.length > 0;

  useEffect(() => {
    if (!canBilingual || bookIdx === undefined || chapter === undefined || !verseNums) return;
    let active = true;
    const otherLang: LangCode = sourceLang === 'ta' ? 'en' : 'ta';
    getVersesByNumbers(db, otherLang, bookIdx, chapter, verseNums)
      .then((res) => {
        if (!active) return;
        if (otherLang === 'en') setEnText(res);
        else setTaText(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [db, canBilingual, bookIdx, chapter, verseNums, sourceLang]);

  const cardSurface = getCardSurface(colors);

  const rangeStr = verseNums ? formatVerseRange(verseNums) : '';
  const enRef =
    bookIdx !== undefined && chapter !== undefined && rangeStr
      ? `${bookName(bookIdx, 'en')} ${chapter}:${rangeStr}`
      : refText;
  const taRef =
    bookIdx !== undefined && chapter !== undefined && rangeStr
      ? `${bookName(bookIdx, 'ta')} ${chapter}:${rangeStr}`
      : refText;

  const activeRef = !canBilingual
    ? `${refText} · ${label}`
    : posterLang === 'both'
      ? `${enRef}  ·  ${taRef}`
      : posterLang === 'ta'
        ? taRef
        : `${enRef} · KJV`;

  const activeDisplayText = useMemo(() => {
    if (!canBilingual) return text;
    if (posterLang === 'both') return `${taText || text} ${enText || text}`;
    return posterLang === 'ta' ? taText || text : enText || text;
  }, [canBilingual, posterLang, taText, enText, text]);

  const activeShareBody = !canBilingual
    ? `“${text}” — ${refText}`
    : posterLang === 'both'
      ? `“${taText || text}”\n\n“${enText || text}”\n— ${enRef}`
      : posterLang === 'ta'
        ? `“${taText || text}” — ${taRef}`
        : `“${enText || text}” — ${enRef}`;

  const { cardWidth, cardHeight } = useMemo(() => {
    const maxW = Math.min(screenWidth - 32, 360);
    if (ratio === '9:16') {
      const maxH = Math.min(screenHeight * 0.56, 520);
      const wFromH = Math.floor(maxH * (9 / 16));
      const w = Math.min(maxW, Math.max(220, wFromH));
      return { cardWidth: w, cardHeight: Math.round(w * (16 / 9)) };
    }
    if (ratio === '1:1') {
      const w = Math.min(maxW, 336);
      return { cardWidth: w, cardHeight: w };
    }
    const w = maxW;
    return { cardWidth: w, cardHeight: Math.round(w * (9 / 16)) };
  }, [screenWidth, screenHeight, ratio]);

  const isLandscape = ratio === '16:9';
  const isBilingualMode = canBilingual && posterLang === 'both';

  const verseFontSize = useMemo(() => {
    const horizPad = isLandscape ? 32 : 40;
    const footerReserve = isLandscape ? 64 : 112;
    const boxW = Math.max(120, cardWidth - horizPad);
    const boxH = Math.max(60, cardHeight - footerReserve);
    return computeSwissFontSize(
      activeDisplayText,
      boxW,
      boxH,
      isBilingualMode,
      isLandscape
    );
  }, [activeDisplayText, cardWidth, cardHeight, isBilingualMode, isLandscape]);

  const englishFontStyle = useMemo(() => {
    if (enFont === 'hedvig') {
      return {
        fontFamily: FONTS.hedvigSerif,
        fontSize: verseFontSize * 0.98,
        lineHeight: verseFontSize * 1.16,
        letterSpacing: -Math.max(0.2, verseFontSize * 0.02),
      };
    }
    if (enFont === 'gambarino') {
      return {
        fontFamily: FONTS.gambarino,
        fontSize: verseFontSize * 1.06,
        lineHeight: verseFontSize * 1.14,
        letterSpacing: -Math.max(0.25, verseFontSize * 0.025),
      };
    }
    return {
      fontFamily: FONTS.sansBold,
      fontSize: verseFontSize,
      lineHeight: verseFontSize * 1.06,
      letterSpacing: -Math.max(0.4, verseFontSize * 0.045),
    };
  }, [enFont, verseFontSize]);

  const tamilFontFamily = useMemo(() => {
    if (taFont === 'notoSerif') return FONTS.tamilSerif;
    if (taFont === 'notoSans') return FONTS.tamilSans;
    return FONTS.anekTamil;
  }, [taFont]);

  const handleShareImage = async () => {
    try {
      if (!posterRef.current) return;
      const uri = await captureRef(posterRef as any, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: activeRef,
        });
      } else {
        showToast('Image sharing is not available on this device');
      }
    } catch {
      showToast('Couldn’t share the image');
    }
  };

  const handleShareText = () => {
    Share.share({
      title: activeRef,
      message: activeShareBody,
    }).catch(() => {});
  };

  const showEnControl = !canBilingual || posterLang === 'en' || posterLang === 'both';
  const showTaControl = canBilingual && (posterLang === 'ta' || posterLang === 'both');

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
      <ScreenHeader title="Share" showBack onBack={back} />

      {/* Language selector */}
      {canBilingual && (
        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
          {(
            [
              ['both', 'Both'],
              ['ta', 'தமிழ்'],
              ['en', 'English'],
            ] as [PosterLangMode, string][]
          ).map(([mode, title]) => {
            const isOn = posterLang === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => setPosterLang(mode)}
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
                  {title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Compact Combobox Row: Size + English Font + Tamil Font + Randomize Color */}
      <View style={styles.controlsRow}>
        <Pressable
          onPress={() => setOpenMenu('ratio')}
          style={({ pressed }) => [
            styles.comboBtn,
            cardSurface,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={[styles.comboValue, { color: colors.fg }]}>{ratio}</Text>
          <Icon name="chevronDown" size={13} color={colors.t2} strokeWidth={2.2} />
        </Pressable>

        {showEnControl && (
          <Pressable
            onPress={() => setOpenMenu('enFont')}
            style={({ pressed }) => [
              styles.comboBtn,
              styles.comboBtnFlex,
              cardSurface,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.comboLabel, { color: colors.t2 }]}>EN</Text>
            <Text
              style={[styles.comboValue, { color: colors.fg }]}
              numberOfLines={1}
            >
              {EN_FONT_SHORT[enFont]}
            </Text>
            <Icon name="chevronDown" size={13} color={colors.t2} strokeWidth={2.2} />
          </Pressable>
        )}

        {showTaControl && (
          <Pressable
            onPress={() => setOpenMenu('taFont')}
            style={({ pressed }) => [
              styles.comboBtn,
              styles.comboBtnFlex,
              cardSurface,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.comboLabel, { color: colors.t2 }]}>TA</Text>
            <Text
              style={[styles.comboValue, { color: colors.fg }]}
              numberOfLines={1}
            >
              {TA_FONT_SHORT[taFont]}
            </Text>
            <Icon name="chevronDown" size={13} color={colors.t2} strokeWidth={2.2} />
          </Pressable>
        )}

        <Pressable
          onPress={randomizeColor}
          accessibilityLabel="Randomize color"
          style={({ pressed }) => [
            styles.randomBtn,
            cardSurface,
            pressed && { opacity: 0.7, transform: [{ scale: 0.96 }] },
          ]}
        >
          <LinearGradient
            colors={[bgColors[1], bgColors[2]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.colorDot}
          />
          <Icon name="shuffle" size={14} color={colors.fg} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Poster Canvas (Sharp square edges, no borderRadius) */}
      <View
        ref={posterRef}
        collapsable={false}
        style={[
          styles.posterFrame,
          {
            width: cardWidth,
            height: cardHeight,
          },
        ]}
      >
        <LinearGradient
          colors={bgColors}
          locations={[0, 0.35, 0.7, 1]}
          start={{ x: 0.05, y: 0.05 }}
          end={{ x: 0.95, y: 0.95 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Texturelabs Paper 348S overlay over gradient */}
        <Image
          source={POSTER_TEXTURE}
          style={[StyleSheet.absoluteFill, { opacity: 0.12 }]}
          resizeMode="cover"
        />

        <View
          style={[
            styles.canvasInner,
            isLandscape && styles.canvasInnerWide,
          ]}
        >
          {/* Verse Typography */}
          <View style={styles.textArea}>
            {isBilingualMode ? (
              <View style={[styles.bilingualWrap, isLandscape && { gap: 4 }]}>
                {!!enText && (
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.55}
                    style={[styles.heroText, englishFontStyle]}
                  >
                    {enText}
                  </Text>
                )}
                {!!taText && (
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.55}
                    style={[
                      styles.heroTamil,
                      {
                        fontFamily: tamilFontFamily,
                        fontSize: Math.max(10.5, verseFontSize * 0.86),
                        lineHeight: Math.max(10.5, verseFontSize * 0.86) * 1.28,
                      },
                    ]}
                  >
                    {taText}
                  </Text>
                )}
              </View>
            ) : (
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.55}
                style={[
                  posterLang === 'ta' ? styles.heroTamil : styles.heroText,
                  posterLang === 'ta'
                    ? {
                        fontFamily: tamilFontFamily,
                        fontSize: verseFontSize,
                        lineHeight: verseFontSize * 1.28,
                        letterSpacing: -0.2,
                      }
                    : englishFontStyle,
                ]}
              >
                {canBilingual
                  ? posterLang === 'ta'
                    ? taText || text
                    : enText || text
                  : text}
              </Text>
            )}
          </View>

          {/* Bottom Reference + Centered Church Footer */}
          <View style={styles.bottomBlock}>
            <Text
              style={[
                styles.refLine,
                isLandscape && { fontSize: 10, marginBottom: 6 },
              ]}
              numberOfLines={1}
            >
              {activeRef}
            </Text>

            <View
              style={[
                styles.footerRow,
                isLandscape && { paddingTop: 6 },
              ]}
            >
              <Image
                source={TSA_LOGO}
                style={[
                  styles.logo,
                  isLandscape && { width: 18, height: 18 },
                ]}
                resizeMode="contain"
              />
              <View style={styles.footerText}>
                <Text
                  style={[
                    styles.orgTitle,
                    isLandscape && { fontSize: 10 },
                  ]}
                >
                  The Salvation Army
                </Text>
                {!isLandscape && (
                  <Text style={styles.orgSub}>
                    Sion Tamil Corps, Mumbai
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.acts}>
        <Pressable
          onPress={handleShareImage}
          style={({ pressed }) => [
            styles.pill,
            { backgroundColor: colors.red },
            pressed && { opacity: 0.75 },
          ]}
        >
          <Icon name="image" size={16} color={colors.onred} strokeWidth={2} />
          <Text style={[styles.pillText, { color: colors.onred }]}>
            Share image
          </Text>
        </Pressable>

        <Pressable
          onPress={handleShareText}
          style={({ pressed }) => [
            styles.pill,
            { backgroundColor: colors.fill },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Icon name="share" size={16} color={colors.fg} strokeWidth={2} />
          <Text style={[styles.pillText, { color: colors.fg }]}>
            Share text
          </Text>
        </Pressable>
      </View>

      {/* Combobox Dropdown Modal */}
      <Modal
        visible={openMenu !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenMenu(null)}
      >
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setOpenMenu(null)}
        >
          <View
            style={[
              styles.menuCard,
              cardSurface,
              { backgroundColor: colors.surf },
            ]}
          >
            <Text style={[styles.menuTitle, { color: colors.t2 }]}>
              {openMenu === 'ratio'
                ? 'ASPECT RATIO'
                : openMenu === 'enFont'
                  ? 'ENGLISH FONT'
                  : 'TAMIL FONT'}
            </Text>

            {openMenu === 'ratio' &&
              RATIO_OPTIONS.map((opt, idx) => {
                const isSelected = opt.value === ratio;
                const isLast = idx === RATIO_OPTIONS.length - 1;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      setRatio(opt.value);
                      setOpenMenu(null);
                    }}
                    style={({ pressed }) => [
                      styles.menuItem,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.line,
                      },
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: isSelected ? colors.red : colors.fg },
                        isSelected && { fontFamily: FONTS.sansSemi },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}

            {openMenu === 'enFont' &&
              EN_FONT_OPTIONS.map((opt, idx) => {
                const isSelected = opt.value === enFont;
                const isLast = idx === EN_FONT_OPTIONS.length - 1;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      setEnFont(opt.value);
                      setOpenMenu(null);
                    }}
                    style={({ pressed }) => [
                      styles.menuItem,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.line,
                      },
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: isSelected ? colors.red : colors.fg },
                        isSelected && { fontFamily: FONTS.sansSemi },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}

            {openMenu === 'taFont' &&
              TA_FONT_OPTIONS.map((opt, idx) => {
                const isSelected = opt.value === taFont;
                const isLast = idx === TA_FONT_OPTIONS.length - 1;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      setTaFont(opt.value);
                      setOpenMenu(null);
                    }}
                    style={({ pressed }) => [
                      styles.menuItem,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.line,
                      },
                      pressed && { opacity: 0.6 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: isSelected ? colors.red : colors.fg },
                        isSelected && { fontFamily: FONTS.sansSemi },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </Pressable>
      </Modal>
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
    borderRadius: 9,
    padding: 2,
    marginTop: 14,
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
    fontSize: 12.5,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  comboBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 11,
  },
  comboBtnFlex: {
    flex: 1,
  },
  comboLabel: {
    fontFamily: FONTS.sans,
    fontSize: 11.5,
  },
  comboValue: {
    fontFamily: FONTS.sansSemi,
    fontSize: 12.5,
    flexShrink: 1,
  },
  randomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 11,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  posterFrame: {
    alignSelf: 'center',
    marginTop: 14,
    borderRadius: 0,
    overflow: 'hidden',
  },
  canvasInner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    justifyContent: 'space-between',
  },
  canvasInnerWide: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  textArea: {
    flex: 1,
    justifyContent: 'center',
  },
  bilingualWrap: {
    gap: 10,
    flexShrink: 1,
  },
  heroText: {
    color: '#FFFFFF',
    flexShrink: 1,
  },
  heroTamil: {
    color: 'rgba(255,255,255,0.92)',
    flexShrink: 1,
  },
  bottomBlock: {
    marginTop: 10,
  },
  refLine: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    color: 'rgba(255,255,255,0.82)',
    letterSpacing: -0.1,
    marginBottom: 10,
    textAlign: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.22)',
    paddingTop: 10,
  },
  logo: {
    width: 24,
    height: 24,
  },
  footerText: {
    alignItems: 'flex-start',
  },
  orgTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 11,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  orgSub: {
    fontFamily: FONTS.sansMedium,
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 1,
  },
  acts: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 11,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  pillText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 14,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.36)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  menuCard: {
    width: '100%',
    maxWidth: 300,
    borderRadius: 16,
    paddingTop: 12,
    overflow: 'hidden',
  },
  menuTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    letterSpacing: 0.6,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemText: {
    fontFamily: FONTS.sans,
    fontSize: 16,
  },
});
