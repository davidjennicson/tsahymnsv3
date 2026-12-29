import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { useSQLiteContext } from 'expo-sqlite';
import { FontPicker } from '../components/FontPicker';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { SONGBOOKS, translit } from '../constants/data';
import { useApp } from '../context/AppContext';
import { getSongByIndex } from '../db/queries';
import { usePinchFontSize } from '../hooks/usePinchFontSize';
import { useResponsive } from '../hooks/useResponsive';
import { FONTS, getCardSurface, getReadingFontFamily } from '../theme';
import { BookmarkItem, SongRow } from '../types';
import { parseLyrics, splitRefrainCue } from '../utils/parseLyrics';

interface SongDetailScreenProps {
  collectionIdx: number;
  songIdx: number;
}

export const SongDetailScreen: React.FC<SongDetailScreenProps> = ({
  collectionIdx,
  songIdx,
}) => {
  const db = useSQLiteContext();
  const {
    colors,
    fontSize,
    setFontSize,
    readingFont,
    setReadingFont,
    songLangMode,
    setSongLangMode,
    isMark,
    toggleBookmark,
    back,
  } = useApp();
  const insets = useSafeAreaInsets();
  const { isTablet, isWideTablet } = useResponsive();
  const sb = SONGBOOKS[collectionIdx];
  const [song, setSong] = useState<SongRow | null>(null);
  const [showFontMenu, setShowFontMenu] = useState(false);
  const cardSurface = getCardSurface(colors);
  const fsPx = fontSize * 16;
  const lineHeight = fsPx * 1.66;
  const lyricFont = getReadingFontFamily(readingFont);
  const { panHandlers, isPinching } = usePinchFontSize(fontSize, setFontSize);

  useEffect(() => {
    let active = true;
    setSong(null);
    getSongByIndex(db, sb.k, songIdx)
      .then((row) => {
        if (active) setSong(row);
      })
      .catch(() => {
        if (active) setSong(null);
      });
    return () => {
      active = false;
    };
  }, [db, sb.k, songIdx]);

  const useTranslit = sb.tamil && songLangMode === 'en';

  const rawLyrics = useMemo(() => {
    if (!song) return '';
    return useTranslit ? translit(song.lyrics) : song.lyrics;
  }, [song, useTranslit]);

  const blocks = useMemo(() => parseLyrics(rawLyrics), [rawLyrics]);

  if (!song) {
    return (
      <View
        style={[
          styles.loadingShell,
          { backgroundColor: colors.bg, paddingTop: insets.top + 8 },
        ]}
      >
        <View style={[styles.navWrap, { maxWidth: isTablet ? 820 : 640 }]}>
          <ScreenHeader title="" showBack onBack={back} />
        </View>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.red} />
        </View>
      </View>
    );
  }

  const isTamilDisplay = sb.tamil && songLangMode === 'ta';
  const baseTitle =
    isTamilDisplay && song.title_ta ? song.title_ta : song.title_en;
  const headingTitle = song.num
    ? `${isTamilDisplay ? 'பாடல்' : 'Song'} ${song.num}: ${baseTitle}`
    : baseTitle;

  const eyebrowParts: string[] = [sb.n];
  if (song.author) eyebrowParts.push(song.author);
  const eyebrowText = eyebrowParts.join('  ·  ').toUpperCase();

  const id = `s:${collectionIdx}:${songIdx}`;
  const saved = isMark(id);
  const bmItem: BookmarkItem = {
    id,
    kind: 'Song',
    title: `${sb.n} ${song.num}`,
    text: song.title_en,
    r: { s: 'song', k: collectionIdx, i: songIdx },
  };

  const handleShare = () => {
    Share.share({
      title: `${sb.n} ${song.num}`,
      message: `${headingTitle}\n\n${rawLyrics.replace(/^§/gm, '')}`,
    }).catch(() => {});
  };

  const numGutterWidth = Math.max(28, Math.round(fsPx * 1.75));
  const sectionIndent = isTablet ? 20 : 12;
  const maxContainerWidth = isWideTablet ? 880 : isTablet ? 760 : 640;

  const renderLyricLineText = (
    line: string,
    key: number,
    baseColor: string,
    allowCueHighlight: boolean
  ) => {
    if (!allowCueHighlight) {
      return (
        <Text
          key={key}
          style={{
            color: baseColor,
            fontFamily: lyricFont,
            fontSize: fsPx,
            lineHeight,
          }}
        >
          {line}
        </Text>
      );
    }

    const { main, cue } = splitRefrainCue(line);
    return (
      <Text
        key={key}
        style={{
          color: baseColor,
          fontFamily: lyricFont,
          fontSize: fsPx,
          lineHeight,
        }}
      >
        {main}
        {cue && <Text style={{ color: colors.chorus }}>{cue}</Text>}
      </Text>
    );
  };

  const songBody = (
    <>
      <Text style={[styles.eyebrow, { color: colors.t2 }]}>{eyebrowText}</Text>

      <Text
        style={[
          styles.songHeading,
          {
            color: colors.fg,
            fontFamily: lyricFont,
            fontSize: isTablet ? 26 : 22,
            lineHeight: isTablet ? 35 : 30,
          },
        ]}
      >
        {headingTitle}
      </Text>

      <View
        style={[
          styles.toolbar,
          isTablet && styles.toolbarTablet,
          { borderBottomColor: colors.line },
        ]}
      >
        {sb.tamil ? (
          <View
            style={[
              styles.seg,
              isTablet && styles.segTablet,
              { backgroundColor: colors.fill },
            ]}
          >
            <Pressable
              onPress={() => setSongLangMode('ta')}
              style={[
                styles.segBtn,
                songLangMode === 'ta' && [
                  styles.segBtnOn,
                  { backgroundColor: colors.surf },
                ],
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: colors.fg },
                  songLangMode === 'ta' && { fontFamily: FONTS.sansSemi },
                ]}
              >
                தமிழ்
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSongLangMode('en')}
              style={[
                styles.segBtn,
                songLangMode === 'en' && [
                  styles.segBtnOn,
                  { backgroundColor: colors.surf },
                ],
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: colors.fg },
                  songLangMode === 'en' && { fontFamily: FONTS.sansSemi },
                ]}
              >
                English
              </Text>
            </Pressable>
          </View>
        ) : (
          <View />
        )}

        <View style={styles.acts}>
          <Pressable
            onPress={() => toggleBookmark(bmItem)}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: saved ? colors.tint : colors.red },
              pressed && { opacity: 0.78 },
            ]}
          >
            <Icon
              name="mark"
              size={15}
              color={saved ? colors.red : colors.onred}
              strokeWidth={2}
              filled={saved}
            />
            <Text
              style={[
                styles.pillText,
                { color: saved ? colors.red : colors.onred },
              ]}
            >
              {saved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: colors.fill },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Icon name="share" size={15} color={colors.fg} strokeWidth={2} />
            <Text style={[styles.pillText, { color: colors.fg }]}>Share</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.lyricsWrap, isTablet && styles.lyricsWrapTablet]}>
        {blocks.map((block, idx) => {
          if (block.type === 'section') {
            if (block.kind === 'meta') {
              return (
                <Text
                  key={idx}
                  style={[
                    styles.metaSection,
                    { color: colors.t2, marginLeft: sectionIndent },
                  ]}
                >
                  {block.label}
                </Text>
              );
            }
            return (
              <Text
                key={idx}
                style={[
                  styles.sectionLabel,
                  {
                    color: colors.red,
                    marginLeft: sectionIndent,
                    marginTop: idx === 0 ? 4 : 24,
                    fontSize: Math.max(14, Math.round(fsPx * 0.88)),
                  },
                ]}
              >
                {block.label}
              </Text>
            );
          }

          if (block.type === 'chorusLines') {
            return (
              <View
                key={idx}
                style={[styles.chorusBlock, { marginLeft: sectionIndent }]}
              >
                {block.lines.map((line, lineIdx) =>
                  renderLyricLineText(line, lineIdx, colors.chorus, false)
                )}
              </View>
            );
          }

          if (block.type === 'stanza') {
            return (
              <View
                key={idx}
                style={[
                  styles.stanzaRow,
                  {
                    marginLeft: isTablet ? 8 : 0,
                    marginTop: idx === 0 ? 4 : 20,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.stanzaNum,
                    {
                      width: numGutterWidth,
                      color: colors.red,
                      fontSize: fsPx,
                      lineHeight,
                    },
                  ]}
                >
                  {block.num}.
                </Text>
                <View style={styles.stanzaBody}>
                  {block.lines.map((line, lineIdx) =>
                    renderLyricLineText(line, lineIdx, colors.fg, true)
                  )}
                </View>
              </View>
            );
          }

          return (
            <View
              key={idx}
              style={[
                styles.paragraphBlock,
                {
                  marginLeft: sectionIndent,
                  marginTop: idx === 0 ? 4 : 18,
                },
              ]}
            >
              {block.lines.map((line, lineIdx) =>
                renderLyricLineText(line, lineIdx, colors.fg, true)
              )}
            </View>
          );
        })}
      </View>

      <View style={[styles.footerDivider, { backgroundColor: colors.line }]} />
      <Text style={[styles.footerCopy, { color: colors.t2 }]}>
        {sb.k === 'esa'
          ? '© The Salvation Army Song Book'
          : sb.k === 'tsa'
            ? '© The Salvation Army Tamil Song Book'
            : '© Christian Tamil Songs'}
      </Text>
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} {...panHandlers}>
      <ScrollView
        scrollEnabled={!isPinching}
        contentContainerStyle={[
          styles.scrollContent,
          {
            maxWidth: maxContainerWidth,
            paddingHorizontal: isTablet ? 28 : 18,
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
          onAa={() => setShowFontMenu(true)}
        />

        {isTablet ? (
          <View
            style={[
              styles.paperCard,
              cardSurface,
              {
                paddingHorizontal: isWideTablet ? 48 : 38,
                paddingVertical: isWideTablet ? 40 : 32,
              },
            ]}
          >
            {songBody}
          </View>
        ) : (
          <View style={styles.phoneBody}>{songBody}</View>
        )}
      </ScrollView>

      <Modal
        visible={showFontMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFontMenu(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowFontMenu(false)}
        >
          <Pressable
            style={[
              styles.fontSheet,
              cardSurface,
              {
                backgroundColor: colors.surf,
                marginBottom: Math.max(insets.bottom, 16),
              },
            ]}
            onPress={() => {}}
          >
            <View style={styles.fontSheetHeader}>
              <Text style={[styles.fontSheetLabel, { color: colors.t2 }]}>
                FONT & TEXT SIZE
              </Text>
              <Pressable
                onPress={() => setShowFontMenu(false)}
                accessibilityLabel="Done"
                hitSlop={8}
              >
                <Text style={[styles.fontSheetDone, { color: colors.red }]}>
                  Done
                </Text>
              </Pressable>
            </View>
            <View style={styles.fontPickerWrap}>
              <FontPicker value={readingFont} onChange={setReadingFont} />
            </View>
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
          </Pressable>
        </Pressable>
      </Modal>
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
  loadingShell: {
    flex: 1,
  },
  navWrap: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 18,
  },
  loading: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  scrollContent: {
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
    marginTop: 6,
  },
  eyebrow: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  songHeading: {
    letterSpacing: -0.3,
  },
  toolbar: {
    flexDirection: 'column',
    gap: 12,
    marginTop: 16,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarTablet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 2,
  },
  segTablet: {
    minWidth: 220,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  segBtnOn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  segText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
  },
  acts: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 15,
  },
  pillText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 13.5,
  },
  lyricsWrap: {
    marginTop: 18,
  },
  lyricsWrapTablet: {
    marginTop: 22,
  },
  sectionLabel: {
    fontFamily: FONTS.sansSemi,
    marginBottom: 10,
  },
  metaSection: {
    fontFamily: FONTS.sansMedium,
    fontStyle: 'italic',
    fontSize: 13.5,
    marginTop: 14,
    marginBottom: 6,
  },
  chorusBlock: {
    marginTop: 2,
    marginBottom: 6,
  },
  stanzaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stanzaNum: {
    fontFamily: FONTS.sansBold,
    fontVariant: ['tabular-nums'],
  },
  stanzaBody: {
    flex: 1,
  },
  paragraphBlock: {
    marginBottom: 2,
  },
  footerDivider: {
    height: StyleSheet.hairlineWidth,
    marginTop: 32,
    marginBottom: 14,
  },
  footerCopy: {
    fontFamily: FONTS.sans,
    fontStyle: 'italic',
    fontSize: 12.5,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
  },
  fontSheet: {
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  fontSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fontSheetLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
  },
  fontSheetDone: {
    fontFamily: FONTS.sansSemi,
    fontSize: 15,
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
  fontPickerWrap: {
    marginTop: 4,
    marginBottom: 14,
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
