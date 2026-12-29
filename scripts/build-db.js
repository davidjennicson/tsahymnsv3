const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { DatabaseSync } = require('node:sqlite');

const htmlPath = path.join(__dirname, '..', 'Daily Word.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function extract(name) {
  const m = html.match(new RegExp(`const ${name} = "([^"]+)"`));
  if (!m) throw new Error(`Could not find ${name}`);
  const buf = Buffer.from(m[1], 'base64');
  return JSON.parse(zlib.gunzipSync(buf).toString('utf8'));
}

// Parse Zefania XML Tamil Bible
function parseTamilXml(xmlPath) {
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const bookNames = [];
  const books = [];

  const bookRegex = /<BIBLEBOOK\s+[^>]*bnumber="(\d+)"[^>]*bname="([^"]*)"[^>]*>([\s\S]*?)<\/BIBLEBOOK>/g;
  const chapRegex = /<CHAPTER\s+[^>]*cnumber="(\d+)"[^>]*>([\s\S]*?)<\/CHAPTER>/g;
  const versRegex = /<VERS\s+[^>]*vnumber="(\d+)"[^>]*>([\s\S]*?)<\/VERS>/g;

  const decodeEntities = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .trim();

  let bMatch;
  while ((bMatch = bookRegex.exec(xml)) !== null) {
    const bIdx = Number(bMatch[1]) - 1;
    const bName = decodeEntities(bMatch[2]);
    const bBody = bMatch[3];
    bookNames[bIdx] = bName;

    const chapters = [];
    let cMatch;
    chapRegex.lastIndex = 0;
    while ((cMatch = chapRegex.exec(bBody)) !== null) {
      const cIdx = Number(cMatch[1]) - 1;
      const cBody = cMatch[2];
      const verses = [];
      let vMatch;
      versRegex.lastIndex = 0;
      while ((vMatch = versRegex.exec(cBody)) !== null) {
        const vIdx = Number(vMatch[1]) - 1;
        verses[vIdx] = decodeEntities(vMatch[2]);
      }
      chapters[cIdx] = verses;
    }
    books[bIdx] = chapters;
  }

  return { books, bookNames };
}

// Tamil transliteration (exact port from Daily Word.html)
const TC = {'க':'k','ங':'ng','ச':'s','ஞ':'nj','ட':'t','ண':'n','த':'th','ந':'n','ப':'p','ம':'m','ய':'y','ர':'r','ல':'l','வ':'v','ழ':'zh','ள':'l','ற':'r','ன':'n','ஜ':'j','ஷ':'sh','ஸ':'s','ஹ':'h'};
const TV = {'அ':'a','ஆ':'aa','இ':'i','ஈ':'ee','உ':'u','ஊ':'oo','எ':'e','ஏ':'e','ஐ':'ai','ஒ':'o','ஓ':'o','ஔ':'au','ஃ':'h'};
const TS = {'ா':'aa','ி':'i','ீ':'ee','ு':'u','ூ':'oo','ெ':'e','ே':'e','ை':'ai','ொ':'o','ோ':'o','ௌ':'au'};

function translit(str) {
  const a = [...str], o = [];
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (TV[c]) { o.push(TV[c]); continue; }
    if (!TC[c]) { o.push(c); continue; }
    const n = a[i + 1], p = a[i - 1], pp = a[i - 2];
    const pure = n === '\u0BCD', prevPure = p === '\u0BCD', prevC = prevPure ? pp : null;
    const prevVowel = p && !prevPure && (TS[p] || TV[p] || (TC[p] && a[i - 1] !== '\u0BCD'));
    const gem = prevPure && prevC === c;
    let r = TC[c];
    if (prevPure && !gem) {
      if (c === 'க' && prevC === 'ங') r = 'g';
      else if (c === 'ச' && prevC === 'ஞ') r = 'j';
      else if (c === 'ட' && prevC === 'ண') r = 'd';
      else if (c === 'ப' && prevC === 'ம') r = 'b';
      else if (c === 'ற' && prevC === 'ன') r = 'dr';
    } else if (gem) {
      if (c === 'ச') r = 'ch'; else if (c === 'ற') r = 'tr';
    } else if (prevVowel && !pure) {
      if (c === 'க') r = 'g'; else if (c === 'ட') r = 'd';
    }
    if (pure) {
      if (c === 'ங' && a[i + 2] === 'க') r = 'n';
      else if (c === 'ஞ' && a[i + 2] === 'ச') r = 'n';
      o.push(r); i++;
    } else if (TS[n]) { o.push(r + TS[n]); i++; }
    else o.push(r + 'a');
  }
  return o.join('')
    .replace(/\bIyesu/g, 'Yesu')
    .replace(/\biyesu/g, 'yesu')
    .replace(/^([a-z])|([\n§]\s*)([a-z])/g, (m, a1, b, c2) => a1 ? a1.toUpperCase() : b + c2.toUpperCase());
}

const outDir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(outDir, { recursive: true });
const dbPath = path.join(outDir, 'dailyword.db');
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA journal_mode = OFF;
  PRAGMA synchronous = OFF;
  PRAGMA temp_store = MEMORY;

  CREATE TABLE verses (
    lang TEXT NOT NULL,
    book_idx INTEGER NOT NULL,
    chapter INTEGER NOT NULL,
    verse INTEGER NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (lang, book_idx, chapter, verse)
  ) WITHOUT ROWID;

  CREATE TABLE songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    collection TEXT NOT NULL,
    idx INTEGER NOT NULL,
    num TEXT NOT NULL,
    title_en TEXT NOT NULL,
    title_ta TEXT NOT NULL,
    author TEXT NOT NULL,
    lyrics TEXT NOT NULL,
    search_text TEXT NOT NULL
  );

  CREATE INDEX idx_songs_collection ON songs (collection, idx);
  CREATE INDEX idx_songs_search ON songs (collection, search_text);
`);

const insertVerse = db.prepare(
  'INSERT INTO verses (lang, book_idx, chapter, verse, text) VALUES (?, ?, ?, ?, ?)'
);

const tamilXmlPath = path.join(__dirname, 'tamil_bible.xml');
const tamil = parseTamilXml(tamilXmlPath);

const bibles = [
  ['en', extract('BIBLE_GZ')],
  ['ta', tamil.books],
];

db.exec('BEGIN');
for (const [lang, books] of bibles) {
  let count = 0;
  for (let b = 0; b < books.length; b++) {
    const chaps = books[b];
    if (!chaps) continue;
    for (let c = 0; c < chaps.length; c++) {
      const vs = chaps[c];
      if (!vs) continue;
      for (let v = 0; v < vs.length; v++) {
        if (vs[v] == null) continue;
        insertVerse.run(lang, b, c + 1, v + 1, vs[v]);
        count++;
      }
    }
  }
  console.log(`Inserted ${count} verses for ${lang}`);
}
db.exec('COMMIT');

const insertSong = db.prepare(
  'INSERT INTO songs (collection, idx, num, title_en, title_ta, author, lyrics, search_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);

const songsData = extract('SONGS_GZ');
db.exec('BEGIN');
for (const key of ['esa', 'tsa', 'tcs']) {
  const rows = songsData[key];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    let num, en, ta, author, lyrics;
    if (key === 'esa') {
      num = String(row[0]);
      en = String(row[1] || '');
      ta = '';
      author = String(row[2] || '');
      lyrics = String(row[3] || '');
    } else if (key === 'tsa') {
      const oldN = row[4] ? String(row[4]) : '-';
      const newN = row[5] ? String(row[5]) : '-';
      num = String(row[5] || row[4] || row[0] || '');
      ta = String(row[1] || '');
      en = translit(ta);
      author = `Old: ${oldN} · New: ${newN}`;
      lyrics = String(row[2] || '');
    } else {
      num = String(row[0] || '');
      ta = String(row[2] || '');
      en = String(row[1] || '') || translit(ta);
      author = '';
      lyrics = String(row[3] || '');
    }
    const extraSearch = key === 'tsa' ? `${row[4] || ''} ${row[5] || ''}` : '';
    const searchText = `${num} ${extraSearch} ${en} ${ta} ${author}`.toLowerCase();
    insertSong.run(key, i, num, en, ta, author, lyrics, searchText);
  }
  console.log(`Inserted ${rows.length} songs for ${key}`);
}
db.exec('COMMIT');

db.exec('VACUUM;');
db.close();

console.log('TAMIL_BOOK_NAMES=' + JSON.stringify(tamil.bookNames));
const stat = fs.statSync(dbPath);
console.log(`Created ${dbPath} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
