import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_THEME, LIGHT_THEME, READING_FONTS, ThemeColors, ThemeMode } from '../theme';
import {
  BibleLayoutMode,
  BookmarkItem,
  HighlightMap,
  LangCode,
  LastRead,
  ReadingFontKey,
  ScreenRoute,
  SongLangMode,
  TabKey,
} from '../types';

const TAB_MAP: Record<ScreenRoute['s'], TabKey> = {
  home: 'home',
  bible: 'bible',
  books: 'bible',
  chapters: 'bible',
  chapter: 'bible',
  songs: 'songs',
  numbers: 'songs',
  song: 'songs',
  doctrine: 'doctrine',
  topic: 'doctrine',
  marks: 'marks',
  readset: 'bible',
  settings: 'home',
  poster: 'home',
};

interface AppContextValue {
  colors: ThemeColors;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  resetPreferences: () => void;

  lang: LangCode;
  setLang: (lang: LangCode) => void;

  fontSize: number;
  setFontSize: (fs: number) => void;

  readingFont: ReadingFontKey;
  setReadingFont: (font: ReadingFontKey) => void;

  bibleLayout: BibleLayoutMode;
  setBibleLayout: (layout: BibleLayoutMode) => void;

  parallelBible: boolean;
  setParallelBible: (parallel: boolean) => void;

  reminderEnabled: boolean;
  setReminderEnabled: (enabled: boolean) => void;
  reminderHour: number;
  reminderMinute: number;
  setReminderTime: (hour: number, minute: number) => void;

  marks: BookmarkItem[];
  isMark: (id: string) => boolean;
  toggleBookmark: (item: BookmarkItem) => boolean;
  setBookmarksBulk: (items: BookmarkItem[], remove: boolean) => void;
  removeBookmark: (id: string) => void;

  hmap: HighlightMap;
  setHighlight: (verseIds: string[], colorIndex: number | null) => void;

  lastRead: LastRead | null;
  setLastRead: (last: LastRead) => void;

  songLangMode: SongLangMode;
  setSongLangMode: (mode: SongLangMode) => void;

  stack: ScreenRoute[];
  currentRoute: ScreenRoute;
  activeTab: TabKey;
  push: (r: ScreenRoute) => void;
  back: () => void;
  swap: (r: ScreenRoute) => void;
  resetToTab: (tab: TabKey) => void;
  openPoster: (
    text: string,
    ref: string,
    label: string,
    meta?: {
      bookIdx: number;
      chapter: number;
      verseNums: number[];
      sourceLang: LangCode;
    }
  ) => void;

  verseBarVisible: boolean;
  setVerseBarVisible: (v: boolean) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const [lang, setLangState] = useState<LangCode>('en');
  const [fontSize, setFontSizeState] = useState<number>(1.15);
  const [readingFont, setReadingFontState] = useState<ReadingFontKey>('hedvig');
  const [bibleLayout, setBibleLayoutState] = useState<BibleLayoutMode>('lines');
  const [parallelBible, setParallelBibleState] = useState<boolean>(false);
  const [reminderEnabled, setReminderEnabledState] = useState<boolean>(true);
  const [reminderHour, setReminderHourState] = useState<number>(7);
  const [reminderMinute, setReminderMinuteState] = useState<number>(0);
  const [marks, setMarksState] = useState<BookmarkItem[]>([]);
  const [hmap, setHmapState] = useState<HighlightMap>({});
  const [lastRead, setLastReadState] = useState<LastRead | null>(null);
  const [songLangMode, setSongLangModeState] = useState<SongLangMode>('ta');

  const [stack, setStack] = useState<ScreenRoute[]>([{ s: 'home' }]);
  const [verseBarVisible, setVerseBarVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const entries = await AsyncStorage.multiGet([
          'dw-theme',
          'dw-lang',
          'dw-fs',
          'dw-rfont',
          'dw-marks',
          'dw-hlmap',
          'dw-last',
          'dw-sl',
          'dw-layout',
          'dw-parallel',
          'dw-rem-on',
          'dw-rem-hr',
          'dw-rem-min',
        ]);
        const map = Object.fromEntries(entries);
        if (map['dw-theme']) setThemeOverride(JSON.parse(map['dw-theme']));
        if (map['dw-lang']) {
          const savedLang = JSON.parse(map['dw-lang']);
          if (savedLang === 'en' || savedLang === 'ta') setLangState(savedLang);
        }
        if (map['dw-fs']) setFontSizeState(JSON.parse(map['dw-fs']));
        if (map['dw-rfont']) {
          const savedFont = JSON.parse(map['dw-rfont']);
          if (READING_FONTS.some((f) => f.key === savedFont)) {
            setReadingFontState(savedFont as ReadingFontKey);
          }
        }
        if (map['dw-marks']) setMarksState(JSON.parse(map['dw-marks']));
        if (map['dw-hlmap']) setHmapState(JSON.parse(map['dw-hlmap']));
        if (map['dw-last']) setLastReadState(JSON.parse(map['dw-last']));
        if (map['dw-sl']) setSongLangModeState(JSON.parse(map['dw-sl']));
        if (map['dw-layout']) setBibleLayoutState(JSON.parse(map['dw-layout']));
        if (map['dw-parallel'] !== null && map['dw-parallel'] !== undefined) {
          setParallelBibleState(JSON.parse(map['dw-parallel']));
        }
        if (map['dw-rem-on'] !== null && map['dw-rem-on'] !== undefined) {
          setReminderEnabledState(JSON.parse(map['dw-rem-on']));
        }
        if (map['dw-rem-hr'] !== null && map['dw-rem-hr'] !== undefined) {
          setReminderHourState(JSON.parse(map['dw-rem-hr']));
        }
        if (map['dw-rem-min'] !== null && map['dw-rem-min'] !== undefined) {
          setReminderMinuteState(JSON.parse(map['dw-rem-min']));
        }
      } catch {
        // Ignore storage read errors on cold start
      }
    })();
  }, []);

  const themeMode: ThemeMode = themeOverride ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const colors = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeOverride(next);
    AsyncStorage.setItem('dw-theme', JSON.stringify(next)).catch(() => {});
  }, [themeMode]);

  const setThemeMode = useCallback((next: ThemeMode) => {
    setThemeOverride(next);
    AsyncStorage.setItem('dw-theme', JSON.stringify(next)).catch(() => {});
  }, []);

  const resetPreferences = useCallback(() => {
    setThemeOverride(null);
    setLangState('en');
    setFontSizeState(1.15);
    setReadingFontState('hedvig');
    setBibleLayoutState('lines');
    setParallelBibleState(false);
    setReminderEnabledState(true);
    setReminderHourState(7);
    setReminderMinuteState(0);
    setSongLangModeState('ta');
    AsyncStorage.multiRemove([
      'dw-theme',
      'dw-lang',
      'dw-fs',
      'dw-rfont',
      'dw-layout',
      'dw-parallel',
      'dw-rem-on',
      'dw-rem-hr',
      'dw-rem-min',
      'dw-sl',
    ]).catch(() => {});
  }, []);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    AsyncStorage.setItem('dw-lang', JSON.stringify(next)).catch(() => {});
  }, []);

  const setFontSize = useCallback((fs: number) => {
    const clamped = Math.min(1.7, Math.max(0.95, Number(fs.toFixed(2))));
    setFontSizeState(clamped);
    AsyncStorage.setItem('dw-fs', JSON.stringify(clamped)).catch(() => {});
  }, []);

  const setReadingFont = useCallback((font: ReadingFontKey) => {
    setReadingFontState(font);
    AsyncStorage.setItem('dw-rfont', JSON.stringify(font)).catch(() => {});
  }, []);

  const setBibleLayout = useCallback((layout: BibleLayoutMode) => {
    setBibleLayoutState(layout);
    AsyncStorage.setItem('dw-layout', JSON.stringify(layout)).catch(() => {});
  }, []);

  const setParallelBible = useCallback((parallel: boolean) => {
    setParallelBibleState(parallel);
    AsyncStorage.setItem('dw-parallel', JSON.stringify(parallel)).catch(() => {});
  }, []);

  const setReminderEnabled = useCallback((enabled: boolean) => {
    setReminderEnabledState(enabled);
    AsyncStorage.setItem('dw-rem-on', JSON.stringify(enabled)).catch(() => {});
  }, []);

  const setReminderTime = useCallback((hour: number, minute: number) => {
    const h = ((hour % 24) + 24) % 24;
    const m = ((minute % 60) + 60) % 60;
    setReminderHourState(h);
    setReminderMinuteState(m);
    AsyncStorage.multiSet([
      ['dw-rem-hr', JSON.stringify(h)],
      ['dw-rem-min', JSON.stringify(m)],
    ]).catch(() => {});
  }, []);

  const isMark = useCallback(
    (id: string) => marks.some((m) => m.id === id),
    [marks]
  );

  const toggleBookmark = useCallback((item: BookmarkItem): boolean => {
    let added = false;
    setMarksState((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      const next = exists ? prev.filter((x) => x.id !== item.id) : [item, ...prev];
      added = !exists;
      AsyncStorage.setItem('dw-marks', JSON.stringify(next)).catch(() => {});
      return next;
    });
    return added;
  }, []);

  const setBookmarksBulk = useCallback((items: BookmarkItem[], remove: boolean) => {
    setMarksState((prev) => {
      const ids = new Set(items.map((i) => i.id));
      const filtered = prev.filter((m) => !ids.has(m.id));
      const next = remove ? filtered : [...items, ...filtered];
      AsyncStorage.setItem('dw-marks', JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setMarksState((prev) => {
      const next = prev.filter((m) => m.id !== id);
      AsyncStorage.setItem('dw-marks', JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setHighlight = useCallback((verseIds: string[], colorIndex: number | null) => {
    setHmapState((prev) => {
      const next = { ...prev };
      for (const id of verseIds) {
        if (colorIndex === null) delete next[id];
        else next[id] = colorIndex;
      }
      AsyncStorage.setItem('dw-hlmap', JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setLastRead = useCallback((last: LastRead) => {
    setLastReadState(last);
    AsyncStorage.setItem('dw-last', JSON.stringify(last)).catch(() => {});
  }, []);

  const setSongLangMode = useCallback((mode: SongLangMode) => {
    setSongLangModeState(mode);
    AsyncStorage.setItem('dw-sl', JSON.stringify(mode)).catch(() => {});
  }, []);

  const push = useCallback((r: ScreenRoute) => {
    setVerseBarVisible(false);
    setStack((prev) => [...prev, r]);
  }, []);

  const back = useCallback(() => {
    setVerseBarVisible(false);
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const swap = useCallback((r: ScreenRoute) => {
    setVerseBarVisible(false);
    setStack((prev) => [...prev.slice(0, -1), r]);
  }, []);

  const resetToTab = useCallback((tab: TabKey) => {
    setVerseBarVisible(false);
    setStack(tab === 'home' ? [{ s: 'home' }] : [{ s: 'home' }, { s: tab }]);
  }, []);

  const openPoster = useCallback(
    (
      text: string,
      ref: string,
      label: string,
      meta?: {
        bookIdx: number;
        chapter: number;
        verseNums: number[];
        sourceLang: LangCode;
      }
    ) => {
      setVerseBarVisible(false);
      setStack((prev) => [...prev, { s: 'poster', text, ref, label, ...meta }]);
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(msg);
    toastTimer.current = setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  }, []);

  const currentRoute = stack[stack.length - 1];
  const activeTab: TabKey = TAB_MAP[currentRoute.s];

  return (
    <AppContext.Provider
      value={{
        colors,
        themeMode,
        setThemeMode,
        toggleTheme,
        resetPreferences,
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
        reminderEnabled,
        setReminderEnabled,
        reminderHour,
        reminderMinute,
        setReminderTime,
        marks,
        isMark,
        toggleBookmark,
        setBookmarksBulk,
        removeBookmark,
        hmap,
        setHighlight,
        lastRead,
        setLastRead,
        songLangMode,
        setSongLangMode,
        stack,
        currentRoute,
        activeTab,
        push,
        back,
        swap,
        resetToTab,
        openPoster,
        verseBarVisible,
        setVerseBarVisible,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
