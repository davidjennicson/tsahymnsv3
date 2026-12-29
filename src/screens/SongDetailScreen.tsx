import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { SONGBOOKS, translit } from '../constants/data';
import { useApp } from '../context/AppContext';
import { getSongByIndex } from '../db/queries';
import { FONTS } from '../theme';
import { BookmarkItem, SongRow } from '../types';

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
    songLangMode,
    setSongLangMode,
    isMark,
    toggleBookmark,
    back,
  } = useApp();
  const insets = useSafeAreaInsets();
  const sb = SONGBOOKS[collectionIdx];
  const [song, setSong] = useState<SongRow | null>(null);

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

  if (!song) {
    return (
      <View
        style={[
          styles.container,
          { flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 },
        ]}
      >
        <ScreenHeader title="Song" showBack onBack={back} />
        <View style={styles.loading}>
          <ActivityIndicator color={colors.red} />
        </View>
      </View>
    );
  }

  const useTranslit = sb.tamil && songLangMode === 'en';
  const title =
    sb.tamil && songLangMode === 'ta' && song.title_ta
      ? song.title_ta
      : song.title_en;

  const id = `s:${collectionIdx}:${songIdx}`;
  const saved = isMark(id);
  const bmItem: BookmarkItem = {
    id,
    kind: 'Song',
    title: `${sb.n} ${song.num}`,
    text: song.title_en,
    r: { s: 'song', k: collectionIdx, i: songIdx },
  };

  const rawLyrics = useTranslit ? translit(song.lyrics) : song.lyrics;
  const lines = rawLyrics.split('\n');

  const handleShare = () => {
    Share.share({
      title: `${sb.n} ${song.num}`,
      message: `${title}\n\n${rawLyrics.replace(/^§/gm, '')}`,
    }).catch(() => {});
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 48,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title={title} showBack onBack={back} />

      {sb.tamil && (
        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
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
            <Text style={[styles.segText, { color: colors.fg }]}>தமிழ்</Text>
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
            <Text style={[styles.segText, { color: colors.fg }]}>English</Text>
          </Pressable>
        </View>
      )}

      {!!song.author && (
        <Text style={[styles.author, { color: colors.t2 }]}>{song.author}</Text>
      )}

      <View style={styles.acts}>
        <Pressable
          onPress={() => toggleBookmark(bmItem)}
          style={[
            styles.pill,
            { backgroundColor: saved ? colors.tint : colors.red },
          ]}
        >
          <Icon
            name="mark"
            size={16}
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
          style={[styles.pill, { backgroundColor: colors.fill }]}
        >
          <Icon name="share" size={16} color={colors.fg} strokeWidth={2} />
          <Text style={[styles.pillText, { color: colors.fg }]}>Share</Text>
        </Pressable>
      </View>

      <View style={styles.lyricsWrap}>
        {lines.map((line, idx) => {
          if (line.startsWith('§')) {
            return (
              <Text key={idx} style={[styles.sectionLabel, { color: colors.red }]}>
                {line.slice(1)}
              </Text>
            );
          }
          return (
            <Text key={idx} style={[styles.lyricLine, { color: colors.fg }]}>
              {line || ' '}
            </Text>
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
    </ScrollView>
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
  seg: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 2,
    marginTop: 14,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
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
  author: {
    fontFamily: FONTS.sans,
    fontSize: 13,
    marginTop: 10,
  },
  acts: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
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
  lyricsWrap: {
    marginTop: 20,
  },
  sectionLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: 13,
    letterSpacing: 0.75,
    textTransform: 'uppercase',
    marginTop: 10,
    marginBottom: 4,
  },
  lyricLine: {
    fontFamily: FONTS.serif,
    fontSize: 18.5,
    lineHeight: 31,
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
