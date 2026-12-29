const TAMIL_TO_PHONETIC: Record<string, string> = {
  அ: 'a', ஆ: 'aa', இ: 'i', ஈ: 'ee', உ: 'u', ஊ: 'oo',
  எ: 'e', ஏ: 'ae', ஐ: 'ai', ஒ: 'o', ஓ: 'oo', ஔ: 'au', ஃ: 'k',
  க: 'ka', ங: 'nga', ச: 'sa', ஞ: 'nya', ட: 'ta', ண: 'na',
  த: 'tha', ந: 'na', ப: 'pa', ம: 'ma', ய: 'ya', ர: 'ra',
  ல: 'la', வ: 'va', ழ: 'zha', ள: 'la', ற: 'ra', ன: 'na',
  ஜ: 'ja', ஷ: 'sha', ஸ: 'sa', ஹ: 'ha',
  'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo',
  'ெ': 'e', 'ே': 'ae', 'ை': 'ai', 'ொ': 'o', 'ோ': 'oo', 'ௌ': 'au', '்': '',
};

export function transliterateTamilToEnglish(input: string): string {
  if (!input) return '';
  let out = '';
  for (const ch of input) {
    out += TAMIL_TO_PHONETIC[ch] ?? ch;
  }
  return out;
}

export function toPhoneticKey(text: string): string {
  if (!text) return '';
  let str = transliterateTamilToEnglish(text.toLowerCase()).replace(/[^a-z0-9]/g, '');
  if (!str) return '';

  str = str
    .replace(/sh/g, 's')
    .replace(/ch/g, 's')
    .replace(/zh/g, 'l')
    .replace(/th/g, 't')
    .replace(/dh/g, 't')
    .replace(/ph/g, 'p')
    .replace(/ck/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/ng/g, 'n')
    .replace(/ny/g, 'n');

  let key = '';
  let prev = '';
  for (let i = 0; i < str.length; i++) {
    let c = str[i];
    if (c === 'c' || c === 'g' || c === 'q' || c === 'x') c = 'k';
    else if (c === 'd') c = 't';
    else if (c === 'b' || c === 'f') c = 'p';
    else if (c === 'z' || c === 'j') c = 's';
    else if (c === 'w') c = 'v';

    if (c === prev && c !== 'a' && c !== 'e' && c !== 'i' && c !== 'o' && c !== 'u') {
      continue;
    }
    key += c;
    prev = c;
  }

  return key
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/ii/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/uu/g, 'u')
    .replace(/ae/g, 'e')
    .replace(/ai/g, 'i')
    .replace(/au/g, 'u')
    .replace(/ou/g, 'u');
}

function calculateSimilarity(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0.0;

  const len1 = s1.length;
  const len2 = s2.length;
  const maxLen = Math.max(len1, len2);

  const d: number[][] = Array.from({ length: len1 + 1 }, () =>
    new Array<number>(len2 + 1).fill(0)
  );
  for (let i = 0; i <= len1; i++) d[i][0] = i;
  for (let j = 0; j <= len2; j++) d[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      let val = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && s1[i - 1] === s2[j - 2] && s1[i - 2] === s2[j - 1]) {
        val = Math.min(val, d[i - 2][j - 2] + cost);
      }
      d[i][j] = val;
    }
  }

  return 1.0 - d[len1][len2] / maxLen;
}

export interface IndexedItem<T> {
  item: T;
  textLower: string;
  secondaryLower: string;
  numberLower: string;
  lyricsLower: string;
  textPhonetic: string;
  secondaryPhonetic: string;
  lyricsPhonetic: string;
  textWordsPhonetic: string[];
  lyricsWordsPhonetic: string[];
}

export interface FuzzyIndexCache<T> {
  items: IndexedItem<T>[];
  phoneticWordMap: Map<string, number[]>;
}

function cleanLyricsText(raw: string): string {
  if (!raw) return '';
  return raw.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function buildFuzzyIndex<T>(
  rawItems: T[],
  getText: (item: T) => string,
  getSecondaryText: (item: T) => string,
  getNumber: (item: T) => string,
  getLyrics: (item: T) => string
): FuzzyIndexCache<T> {
  const items: IndexedItem<T>[] = new Array(rawItems.length);
  const phoneticWordMap = new Map<string, number[]>();

  for (let i = 0; i < rawItems.length; i++) {
    const item = rawItems[i];
    const text = getText(item);
    const secondary = getSecondaryText(item);
    const number = getNumber(item);
    const lyrics = cleanLyricsText(getLyrics(item));

    const textWordsPhonetic = `${text} ${secondary}`
      .toLowerCase()
      .split(/\s+/)
      .map(toPhoneticKey)
      .filter(Boolean);

    const lyricsWordsPhonetic = lyrics
      .split(/\s+/)
      .map(toPhoneticKey)
      .filter((w) => w.length >= 3);

    const indexed: IndexedItem<T> = {
      item,
      textLower: text.toLowerCase(),
      secondaryLower: secondary.toLowerCase(),
      numberLower: number.toLowerCase(),
      lyricsLower: lyrics,
      textPhonetic: toPhoneticKey(text),
      secondaryPhonetic: toPhoneticKey(secondary),
      lyricsPhonetic: toPhoneticKey(lyrics),
      textWordsPhonetic,
      lyricsWordsPhonetic,
    };
    items[i] = indexed;

    const seen = new Set<string>();
    for (const w of textWordsPhonetic) {
      if (seen.has(w)) continue;
      seen.add(w);
      let arr = phoneticWordMap.get(w);
      if (!arr) {
        arr = [];
        phoneticWordMap.set(w, arr);
      }
      arr.push(i);
    }
    for (const w of lyricsWordsPhonetic) {
      if (seen.has(w)) continue;
      seen.add(w);
      let arr = phoneticWordMap.get(w);
      if (!arr) {
        arr = [];
        phoneticWordMap.set(w, arr);
      }
      arr.push(i);
    }
  }

  return { items, phoneticWordMap };
}

export function searchFuzzyIndex<T>(
  query: string,
  cache: FuzzyIndexCache<T>,
  limit = 200
): { rows: T[]; hasMore: boolean } {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    const all = cache.items.slice(0, limit).map((e) => e.item);
    return { rows: all, hasMore: cache.items.length > limit };
  }

  const queryPhonetic = toPhoneticKey(cleanQuery);
  const queryWordsPhonetic = cleanQuery
    .split(/\s+/)
    .map(toPhoneticKey)
    .filter(Boolean);

  let targetItems: IndexedItem<T>[] = cache.items;
  if (queryPhonetic.length >= 3 && cache.phoneticWordMap.size > 0) {
    const candidateSet = new Set<number>();
    for (const [word, indices] of cache.phoneticWordMap.entries()) {
      if (word.startsWith(queryPhonetic) || queryPhonetic.startsWith(word)) {
        for (const idx of indices) candidateSet.add(idx);
      }
    }
    if (candidateSet.size > 0) {
      targetItems = [];
      for (const idx of candidateSet) targetItems.push(cache.items[idx]);
    }
  }

  const scored: { item: T; score: number }[] = [];

  for (const entry of targetItems) {
    let score = 0;

    if (entry.numberLower && entry.numberLower === cleanQuery) {
      score = 100;
    } else if (entry.numberLower && entry.numberLower.includes(cleanQuery)) {
      score = 90;
    } else if (
      entry.textLower.includes(cleanQuery) ||
      entry.secondaryLower.includes(cleanQuery)
    ) {
      score =
        entry.textLower.startsWith(cleanQuery) ||
        entry.secondaryLower.startsWith(cleanQuery)
          ? 85
          : 75;
    } else if (
      queryPhonetic &&
      (entry.textPhonetic.includes(queryPhonetic) ||
        entry.secondaryPhonetic.includes(queryPhonetic))
    ) {
      score =
        entry.textPhonetic.startsWith(queryPhonetic) ||
        entry.secondaryPhonetic.startsWith(queryPhonetic)
          ? 70
          : 65;
    } else if (entry.lyricsLower.includes(cleanQuery)) {
      score = 60;
    } else if (
      queryPhonetic.length >= 3 &&
      entry.lyricsPhonetic.includes(queryPhonetic)
    ) {
      score = 55;
    } else {
      let maxWordScore = 0;
      for (const qPhon of queryWordsPhonetic) {
        for (const iPhon of entry.textWordsPhonetic) {
          if (iPhon.startsWith(qPhon) || qPhon.startsWith(iPhon)) {
            maxWordScore = Math.max(maxWordScore, 0.55);
          } else if (Math.abs(qPhon.length - iPhon.length) <= 3) {
            const sim = calculateSimilarity(qPhon, iPhon);
            if (sim >= 0.4) maxWordScore = Math.max(maxWordScore, sim * 0.5);
          }
        }
      }
      if (maxWordScore < 0.4) {
        for (const qPhon of queryWordsPhonetic) {
          if (qPhon.length < 3) continue;
          for (const iPhon of entry.lyricsWordsPhonetic) {
            if (iPhon === qPhon) maxWordScore = Math.max(maxWordScore, 0.45);
            else if (iPhon.startsWith(qPhon)) {
              maxWordScore = Math.max(maxWordScore, 0.4);
            }
          }
        }
      }
      if (maxWordScore > 0) score = maxWordScore * 50;
    }

    if (score > 0) {
      scored.push({ item: entry.item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    rows: scored.slice(0, limit).map((s) => s.item),
    hasMore: scored.length > limit,
  };
}
