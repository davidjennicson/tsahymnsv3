import { SQLiteDatabase } from 'expo-sqlite';
import { LangCode, SongCollectionKey, SongRow, SongSummaryRow, VerseRow } from '../types';

export async function getChapterVerses(
  db: SQLiteDatabase,
  lang: LangCode,
  bookIdx: number,
  chapter: number
): Promise<VerseRow[]> {
  return db.getAllAsync<VerseRow>(
    'SELECT verse, text FROM verses WHERE lang = ? AND book_idx = ? AND chapter = ? ORDER BY verse ASC',
    [lang, bookIdx, chapter]
  );
}

export async function getVersesByNumbers(
  db: SQLiteDatabase,
  lang: LangCode,
  bookIdx: number,
  chapter: number,
  verseNums: number[]
): Promise<string> {
  if (verseNums.length === 0) return '';
  const placeholders = verseNums.map(() => '?').join(',');
  const rows = await db.getAllAsync<VerseRow>(
    `SELECT verse, text FROM verses WHERE lang = ? AND book_idx = ? AND chapter = ? AND verse IN (${placeholders}) ORDER BY verse ASC`,
    [lang, bookIdx, chapter, ...verseNums]
  );
  return rows.map((r) => r.text).join(' ');
}

export async function getSampleVerse(db: SQLiteDatabase, lang: LangCode): Promise<string> {
  const row = await db.getFirstAsync<{ text: string }>(
    'SELECT text FROM verses WHERE lang = ? AND book_idx = 18 AND chapter = 23 AND verse = 1',
    [lang]
  );
  return row?.text || 'The LORD is my shepherd; I shall not want.';
}

export async function searchSongs(
  db: SQLiteDatabase,
  collection: SongCollectionKey,
  query: string,
  limit = 200
): Promise<{ rows: SongRow[]; hasMore: boolean }> {
  const q = query.trim().toLowerCase();
  if (!q) {
    const rows = await db.getAllAsync<SongRow>(
      'SELECT id, collection, idx, num, title_en, title_ta, author, lyrics FROM songs WHERE collection = ? ORDER BY idx ASC LIMIT ?',
      [collection, limit + 1]
    );
    return {
      rows: rows.slice(0, limit),
      hasMore: rows.length > limit,
    };
  }

  const pattern = `%${q}%`;
  const rows = await db.getAllAsync<SongRow>(
    'SELECT id, collection, idx, num, title_en, title_ta, author, lyrics FROM songs WHERE collection = ? AND search_text LIKE ? ORDER BY idx ASC LIMIT ?',
    [collection, pattern, limit + 1]
  );
  return {
    rows: rows.slice(0, limit),
    hasMore: rows.length > limit,
  };
}

export async function getSongSummariesInCollection(
  db: SQLiteDatabase,
  collection: SongCollectionKey
): Promise<SongSummaryRow[]> {
  return db.getAllAsync<SongSummaryRow>(
    'SELECT id, collection, idx, num, title_en, title_ta, author FROM songs WHERE collection = ? ORDER BY idx ASC',
    [collection]
  );
}

export async function searchSongsByLyrics(
  db: SQLiteDatabase,
  collection: SongCollectionKey,
  query: string,
  limit = 50
): Promise<SongSummaryRow[]> {
  const pattern = `%${query.trim()}%`;
  return db.getAllAsync<SongSummaryRow>(
    'SELECT id, collection, idx, num, title_en, title_ta, author FROM songs WHERE collection = ? AND lyrics LIKE ? ORDER BY idx ASC LIMIT ?',
    [collection, pattern, limit]
  );
}

export async function getSongByIndex(
  db: SQLiteDatabase,
  collection: SongCollectionKey,
  idx: number
): Promise<SongRow | null> {
  return db.getFirstAsync<SongRow>(
    'SELECT id, collection, idx, num, title_en, title_ta, author, lyrics FROM songs WHERE collection = ? AND idx = ?',
    [collection, idx]
  );
}
