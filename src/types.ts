import { LangCode, SongCollectionKey } from './constants/data';

export type ScreenRoute =
  | { s: 'home' }
  | { s: 'bible' }
  | { s: 'books' }
  | { s: 'chapters'; b: number }
  | { s: 'chapter'; b: number; c: number }
  | { s: 'songs' }
  | { s: 'numbers'; k: number }
  | { s: 'song'; k: number; i: number }
  | { s: 'doctrine' }
  | { s: 'topic'; i: number }
  | { s: 'marks' }
  | { s: 'readset' }
  | { s: 'settings' }
  | {
      s: 'poster';
      text: string;
      ref: string;
      label: string;
      bookIdx?: number;
      chapter?: number;
      verseNums?: number[];
      sourceLang?: LangCode;
    };

export type TabKey = 'home' | 'bible' | 'songs' | 'doctrine' | 'marks';

export interface BookmarkItem {
  id: string;
  kind: 'Verse' | 'Song';
  title: string;
  text: string;
  r: ScreenRoute;
}

export interface LastRead {
  b: number;
  c: number;
}

export interface SongSummaryRow {
  id: number;
  collection: SongCollectionKey;
  idx: number;
  num: string;
  title_en: string;
  title_ta: string;
  author: string;
}

export interface SongRow extends SongSummaryRow {
  lyrics: string;
}

export interface VerseRow {
  verse: number;
  text: string;
}

export type HighlightMap = Record<string, number>;
export type SongLangMode = 'ta' | 'en';
export type BibleLayoutMode = 'flow' | 'lines';
export type ReadingFontKey =
  | 'literata'
  | 'hedvig'
  | 'newsreader'
  | 'sourceSerif4'
  | 'gambarino'
  | 'inter'
  | 'notoSerif'
  | 'notoSans'
  | 'anek';
export type { LangCode, SongCollectionKey };
