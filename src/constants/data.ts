export type LangCode = 'en' | 'ta';
export type SongCollectionKey = 'esa' | 'tsa' | 'tcs';

export interface BibleBook {
  n: string;
  c: number;
}

export const BOOKS: BibleBook[] = (
  'Genesis:50,Exodus:40,Leviticus:27,Numbers:36,Deuteronomy:34,Joshua:24,Judges:21,Ruth:4,1 Samuel:31,2 Samuel:24,1 Kings:22,2 Kings:25,1 Chronicles:29,2 Chronicles:36,Ezra:10,Nehemiah:13,Esther:10,Job:42,Psalms:150,Proverbs:31,Ecclesiastes:12,Song of Solomon:8,Isaiah:66,Jeremiah:52,Lamentations:5,Ezekiel:48,Daniel:12,Hosea:14,Joel:3,Amos:9,Obadiah:1,Jonah:4,Micah:7,Nahum:3,Habakkuk:3,Zephaniah:3,Haggai:2,Zechariah:14,Malachi:4,' +
  'Matthew:28,Mark:16,Luke:24,John:21,Acts:28,Romans:16,1 Corinthians:16,2 Corinthians:13,Galatians:6,Ephesians:6,Philippians:4,Colossians:4,1 Thessalonians:5,2 Thessalonians:3,1 Timothy:6,2 Timothy:4,Titus:3,Philemon:1,Hebrews:13,James:5,1 Peter:5,2 Peter:3,1 John:5,2 John:1,3 John:1,Jude:1,Revelation:22'
)
  .split(',')
  .map((s) => {
    const [n, c] = s.split(':');
    return { n, c: +c };
  });

export const bookIndexByName = (n: string): number => BOOKS.findIndex((b) => b.n === n);

export const LANGS: { c: LangCode; n: string }[] = [
  { c: 'en', n: 'English' },
  { c: 'ta', n: 'தமிழ்' },
];

export const LANG_LABELS: Record<LangCode, string> = {
  en: 'KJV',
  ta: 'தமிழ் வேதாகமம் (BSI)',
};

export const NAMES: Partial<Record<LangCode, string[]>> = {
  ta: [
    'ஆதியாகமம்', 'யாத்திராகமம்', 'லேவியராகமம்', 'எண்ணாகமம்', 'உபாகமம்', 'யோசுவா',
    'நியாயாதிபதிகள்', 'ரூத்', 'I சாமுவேல்', 'II சாமுவேல்', 'I இராஜாக்கள்', 'II இராஜாக்கள்',
    'I நாளாகமம்', 'II நாளாகமம்', 'எஸ்றா', 'நெகேமியா', 'எஸ்தர்', 'யோபு',
    'சங்கீதம்', 'நீதிமொழிகள்', 'பிரசங்கி', 'உன்னதப்பாட்டு', 'ஏசாயா', 'எரேமியா',
    'புலம்பல்', 'எசேக்கியேல்', 'தானியேல்', 'ஓசியா', 'யோவேல்', 'ஆமோஸ்',
    'ஒபதியா', 'யோனா', 'மீகா', 'நாகூம்', 'ஆபகூக்', 'செப்பனியா',
    'ஆகாய்', 'சகரியா', 'மல்கியா', 'மத்தேயு', 'மாற்கு', 'லூக்கா',
    'யோவான்', 'அப்போஸ்தலருடைய நடபடிகள்', 'ரோமர்', 'I கொரிந்தியர்', 'II கொரிந்தியர்',
    'கலாத்தியர்', 'எபேசியர்', 'பிலிப்பியர்', 'கொலோசெயர்', 'I தெசலோனிக்கேயர்',
    'II தெசலோனிக்கேயர்', 'I தீமோத்தேயு', 'II தீமோத்தேயு', 'தீத்து', 'பிலேமோன்',
    'எபிரெயர்', 'யாக்கோபு', 'I பேதுரு', 'II பேதுரு', 'I யோவான்', 'II யோவான்',
    'III யோவான்', 'யூதா', 'வெளிப்படுத்தின விசேஷம்',
  ],
};

export const bookName = (index: number, lang: LangCode): string => {
  return NAMES[lang]?.[index] || BOOKS[index]?.n || '';
};

export {
  type DailyPromise,
  getPromiseForDayOfYear,
  getTodaysPromise,
  PROMISES,
} from './promises';

export interface SongbookInfo {
  n: string;
  k: SongCollectionKey;
  tamil: boolean;
}

export const SONGBOOKS: SongbookInfo[] = [
  { n: 'English Salvation Army Songs', k: 'esa', tamil: false },
  { n: 'Tamil Salvation Army Songs', k: 'tsa', tamil: true },
  { n: 'Tamil Christian Songs', k: 'tcs', tamil: true },
];

export const DOCTRINES_EN: string[] = [
  'We Believe that the Scriptures of the Old and New Testaments were given by the inspiration of God and that they only constitute the Divine rule of Christian faith and practice.',
  'We Believe that there is only one God, who is infinitely perfect, the Creator, Preserver, and Governor of all things, and who is the only proper object of religious worship.',
  'We Believe that there are three persons in the Godhead - the Father, the Son, and the Holy Ghost, undivided in essence and co-equal in power and glory.',
  'We Believe that in the person of Jesus Christ the Divine and human natures are united so that He is truly and properly God and truly and properly man.',
  'We Believe that our first parents were created in a state of innocency, but by their disobedience, they lost their purity and happiness, and that in consequence of their fall, all men have become sinners, totally depraved, and as such are justly exposed to the wrath of God.',
  'We Believe that the Lord Jesus Christ has by His suffering and death made an atonement for the whole world so that whosoever will may be saved.',
  'We Believe that repentance toward God, faith in our Lord Jesus Christ, and regeneration by the Holy Spirit are necessary for salvation.',
  'We Believe that we are justified by grace through faith in our Lord Jesus Christ and that he that believeth hath the witness in himself.',
  'We Believe that continuance in a state of salvation depends upon continued obedient faith in Christ.',
  'We Believe that it is the privilege of all believers to be wholly sanctified and that their whole spirit, soul, and body may be preserved blameless unto the coming of our Lord Jesus Christ.',
  'We Believe in the immortality of the soul, the resurrection of the body, the general judgment at the end of the world, the eternal happiness of the righteous, and the endless punishment of the wicked.',
];

export const DOCTRINES_TA: string[] = [
  'பழைய ஏற்பாடும், புதிய ஏற்பாடும் அடங்கிய வேதாகமமானது தேவனுடைய ஏவுதலினால் அருளப்பட்டதென்றும், கிறிஸ்தவ விசுவாசமும், கிரியையுமாகிய தெய்வீகச் சட்டம் அதில் அடங்கியிருக்கிறதென்றும் விசுவாசிக்கிறோம்.',
  'எல்லாவற்றிற்கும் சிருஷ்டிகரும், பாதுகாவலரும், ஆளுகிறவரும், சர்வபூரணருமான ஒரே தேவன் உண்டென்றும், அவரே மார்க்கீக வணக்கத்திற்குரியவரென்றும் விசுவாசிக்கிறோம்.',
  'தத்துவத்தில் பிரியாதவர்களும், வல்லமையிலும், மகிமையிலும், சமமானவர்களுமான பிதா, குமாரன், பரிசுத்தாவியானவராகிய மூவர் தேவத்துவத்தில் உண்டென்றும் விசுவாசிக்கிறோம்.',
  'கர்த்தராகிய கிறிஸ்துவில் தெய்வீகத் தன்மையும், மனிதத்தன்மையும் பொருந்தியிருக்கின்றனவென்றும், அதனால் அவர் மெய்யாகவே தேவனாகவும், மெய்யாகவே மனிதனாகவும், இருக்கிறாரென்றும் விசுவாசிக்கிறோம்.',
  'நமது ஆதிப்பெற்றோர் நிர்மலமான நிலையில் சிருஷ்டிக்கப்பட்டார்களென்றும், ஆனால் அவர்களுடைய கீழ்ப்படியாமையால் தங்களுடைய தூய்மையையும், பாக்கியத்தையும் இழந்தார்கள் என்றும், அதன் பலனாய் எல்லா மனிதரும் பாவிகளாயும், முற்றிலும் சீரழிந்தவர்களாயும் ஆனார்களென்றும், ஆகையால் தேவனுடைய நியாயமான கோபாக்கினைக்குள்ளானார்களென்றும் விசுவாசிக்கிறோம்.',
  'கர்த்தராகிய இயேசுகிறிஸ்து, விருப்பமுள்ளவர்களெவர்களோ அவர்கள் அனைவரும் இரட்சிக்கப்படும் பொருட்டு, தம்முடைய பாடு மரணத்தால் உலகம் முழுவதற்கும் வேண்டிய பிராயச்சித்தப் பலியானாரென்றும் விசுவாசிக்கிறோம்.',
  'தேவனுக்கு முன் மனஸ்தாபமும் கர்த்தராகிய இயேசு கிறிஸ்துவில் விசுவாசமும், பரிசுத்தாவியானவராலுண்டாகும் மறுபிறப்பும் இரட்சிப்புக்கு அவசியமென விசுவாசிக்கிறோம்.',
  'கர்த்தராகிய கிறிஸ்து இயேசுவிலுள்ள விசுவாசத்தின் மூலம் அவருடைய கிருபையினால் நீதிமான்களாக்கப்படுகிறோம் என்றும், அவரில் விசுவாசிக்கிறவன் தன்னிலே அந்த சாட்சியை உடையவனாய் இருக்கிறாரென்றும் விசுவாசிக்கிறோம்.',
  'இரட்சிப்பில் நிலைத்திருப்பது கிறிஸ்துவில் உள்ள தொடர்பான விசுவாசத்திலும், கீழ்ப்படிதலிலும், சார்ந்திருக்கிறதென்று விசுவாசிக்கிறோம்.',
  'முற்றிலும் சுத்திகரிக்கப்பட்டிருத்தல், விசுவாசிகள் யாவருடைய சிலாக்கியமாயிருக்கிறதென்றும், அவர்களுடைய ஆவி, ஆத்துமா, சரீரம் முழுவதும் கர்த்தராகிய இயேசுகிறிஸ்துவின் வருகை மட்டும் குற்றமற்றதாய்க் காக்கப்படக் கூடுமென்றும் விசுவாசிக்கிறோம்.',
  'ஆத்துமாவின் அழியாமையிலும், சரீரத்தின் உயிர்த்தெழுதலிலும், உலக முடிவிலுண்டாகும் பொதுவான நியாயத் தீர்ப்பிலும், நீதிமான்களுடைய நித்திய ஆனந்தத்திலும் துன்மார்க்கருடைய நித்திய ஆக்கினையிலும் நாம் விசுவாசிக்கிறோம்.',
];

const TC: Record<string, string> = {
  க: 'k', ங: 'ng', ச: 's', ஞ: 'nj', ட: 't', ண: 'n', த: 'th', ந: 'n',
  ப: 'p', ம: 'm', ய: 'y', ர: 'r', ல: 'l', வ: 'v', ழ: 'zh', ள: 'l',
  ற: 'r', ன: 'n', ஜ: 'j', ஷ: 'sh', ஸ: 's', ஹ: 'h',
};
const TV: Record<string, string> = {
  அ: 'a', ஆ: 'aa', இ: 'i', ஈ: 'ee', உ: 'u', ஊ: 'oo', எ: 'e', ஏ: 'e',
  ஐ: 'ai', ஒ: 'o', ஓ: 'o', ஔ: 'au', ஃ: 'h',
};
const TS: Record<string, string> = {
  'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo',
  'ெ': 'e', 'ே': 'e', 'ை': 'ai', 'ொ': 'o', 'ோ': 'o', 'ௌ': 'au',
};

export function translit(str: string): string {
  const a = [...str];
  const o: string[] = [];
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (TV[c]) {
      o.push(TV[c]);
      continue;
    }
    if (!TC[c]) {
      o.push(c);
      continue;
    }
    const n = a[i + 1];
    const p = a[i - 1];
    const pp = a[i - 2];
    const pure = n === '\u0BCD';
    const prevPure = p === '\u0BCD';
    const prevC = prevPure ? pp : null;
    const prevVowel = Boolean(p && !prevPure && (TS[p] || TV[p] || (TC[p] && a[i - 1] !== '\u0BCD')));
    const gem = prevPure && prevC === c;
    let r = TC[c];
    if (prevPure && !gem) {
      if (c === 'க' && prevC === 'ங') r = 'g';
      else if (c === 'ச' && prevC === 'ஞ') r = 'j';
      else if (c === 'ட' && prevC === 'ண') r = 'd';
      else if (c === 'ப' && prevC === 'ம') r = 'b';
      else if (c === 'ற' && prevC === 'ன') r = 'dr';
    } else if (gem) {
      if (c === 'ச') r = 'ch';
      else if (c === 'ற') r = 'tr';
    } else if (prevVowel && !pure) {
      if (c === 'க') r = 'g';
      else if (c === 'ட') r = 'd';
    }
    if (pure) {
      if (c === 'ங' && a[i + 2] === 'க') r = 'n';
      else if (c === 'ஞ' && a[i + 2] === 'ச') r = 'n';
      o.push(r);
      i++;
    } else if (TS[n]) {
      o.push(r + TS[n]);
      i++;
    } else {
      o.push(r + 'a');
    }
  }
  return o
    .join('')
    .replace(/\bIyesu/g, 'Yesu')
    .replace(/\biyesu/g, 'yesu')
    .replace(/^([a-z])|([\n§]\s*)([a-z])/g, (_, a1, b, c2) =>
      a1 ? a1.toUpperCase() : b + c2.toUpperCase()
    );
}
