import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteProvider } from 'expo-sqlite';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Literata_400Regular,
  Literata_500Medium,
  Literata_700Bold,
} from '@expo-google-fonts/literata';
import {
  AnekTamil_400Regular,
  AnekTamil_500Medium,
} from '@expo-google-fonts/anek-tamil';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import { NotoSansTamil_400Regular } from '@expo-google-fonts/noto-sans-tamil';
import { NotoSerifTamil_400Regular } from '@expo-google-fonts/noto-serif-tamil';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { SourceSerif4_400Regular } from '@expo-google-fonts/source-serif-4';

import * as Notifications from 'expo-notifications';
import { FloatingNav } from './src/components/FloatingNav';
import { Toast } from './src/components/Toast';
import { AppProvider, useApp } from './src/context/AppContext';
import { BibleBooksScreen } from './src/screens/BibleBooksScreen';
import { BibleLanguagesScreen } from './src/screens/BibleLanguagesScreen';
import { BookmarksScreen } from './src/screens/BookmarksScreen';
import { ChapterReaderScreen } from './src/screens/ChapterReaderScreen';
import { ChaptersGridScreen } from './src/screens/ChaptersGridScreen';
import { DoctrineScreen } from './src/screens/DoctrineScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { PosterShareScreen } from './src/screens/PosterShareScreen';
import { ReadingSettingsScreen } from './src/screens/ReadingSettingsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SongbooksScreen } from './src/screens/SongbooksScreen';
import { SongDetailScreen } from './src/screens/SongDetailScreen';
import { SongListScreen } from './src/screens/SongListScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { TopicScreen } from './src/screens/TopicScreen';
import { scheduleDailyVerseNotifications } from './src/utils/notifications';

const MainShell: React.FC = () => {
  const {
    colors,
    themeMode,
    currentRoute,
    stack,
    push,
    back,
    reminderEnabled,
    reminderHour,
    reminderMinute,
  } = useApp();
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const screenY = useRef(new Animated.Value(0)).current;
  const routeKey = JSON.stringify(currentRoute);

  useEffect(() => {
    scheduleDailyVerseNotifications(reminderEnabled, reminderHour, reminderMinute);
  }, [reminderEnabled, reminderHour, reminderMinute]);

  useEffect(() => {
    const handleResponse = (response: Notifications.NotificationResponse | null) => {
      const data = response?.notification.request.content.data as
        | { bookIdx?: number; chapter?: number }
        | undefined;
      if (typeof data?.bookIdx === 'number' && typeof data?.chapter === 'number') {
        push({ s: 'chapter', b: data.bookIdx, c: data.chapter });
      }
    };

    Notifications.getLastNotificationResponseAsync()
      .then((res) => {
        if (res) handleResponse(res);
      })
      .catch(() => {});

    const sub = Notifications.addNotificationResponseReceivedListener(handleResponse);
    return () => sub.remove();
  }, [push]);

  useEffect(() => {
    screenOpacity.setValue(0.88);
    screenY.setValue(10);
    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      }),
      Animated.spring(screenY, {
        toValue: 0,
        damping: 26,
        stiffness: 260,
        mass: 0.85,
        useNativeDriver: true,
      }),
    ]).start();
  }, [routeKey, screenOpacity, screenY]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        back();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, back]);

  const renderScreen = () => {
    switch (currentRoute.s) {
      case 'home':
        return <HomeScreen />;
      case 'bible':
        return <BibleLanguagesScreen />;
      case 'books':
        return <BibleBooksScreen />;
      case 'chapters':
        return <ChaptersGridScreen bookIdx={currentRoute.b} />;
      case 'chapter':
        return (
          <ChapterReaderScreen
            bookIdx={currentRoute.b}
            chapter={currentRoute.c}
          />
        );
      case 'songs':
        return <SongbooksScreen />;
      case 'numbers':
        return <SongListScreen collectionIdx={currentRoute.k} />;
      case 'song':
        return (
          <SongDetailScreen
            collectionIdx={currentRoute.k}
            songIdx={currentRoute.i}
          />
        );
      case 'doctrine':
        return <DoctrineScreen />;
      case 'topic':
        return <TopicScreen topicIdx={currentRoute.i} />;
      case 'marks':
        return <BookmarksScreen />;
      case 'readset':
        return <ReadingSettingsScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'poster':
        return (
          <PosterShareScreen
            text={currentRoute.text}
            refText={currentRoute.ref}
            label={currentRoute.label}
            bookIdx={currentRoute.bookIdx}
            chapter={currentRoute.chapter}
            verseNums={currentRoute.verseNums}
            sourceLang={currentRoute.sourceLang}
          />
        );
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar
        barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <Animated.View
        style={[
          styles.root,
          {
            opacity: screenOpacity,
            transform: [{ translateY: screenY }],
          },
        ]}
      >
        {renderScreen()}
      </Animated.View>
      <FloatingNav />
      <Toast />
    </View>
  );
};

const FallbackLoader: React.FC = () => (
  <View style={styles.loader}>
    <ActivityIndicator size="large" color="#D70015" />
  </View>
);

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Literata_400Regular,
    Literata_500Medium,
    Literata_700Bold,
    NotoSansTamil_400Regular,
    NotoSerifTamil_400Regular,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    HedvigLettersSerif_400Regular: require('./assets/fonts/HedvigLettersSerif.ttf'),
    Gambarino_400Regular: require('./assets/fonts/Gambarino-Regular.ttf'),
    Newsreader_400Regular,
    SourceSerif4_400Regular,
    AnekTamil_400Regular,
    AnekTamil_500Medium,
  });

  if (!fontsLoaded) {
    return <FallbackLoader />;
  }

  return (
    <SafeAreaProvider>
      <Suspense fallback={<FallbackLoader />}>
        <SQLiteProvider
          databaseName="dailyword_v3.db"
          assetSource={{
            assetId: require('./assets/dailyword.db'),
            forceOverwrite: true,
          }}
          useSuspense
        >
          <AppProvider>
            <MainShell />
          </AppProvider>
        </SQLiteProvider>
      </Suspense>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F7',
  },
});
