import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { bookIndexByName } from '../constants/data';
import { getPromiseForDayOfYear } from '../constants/promises';

const CHANNEL_ID = 'daily-verse';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function scheduleDailyVerseNotifications(
  enabled = true,
  hour = 7,
  minute = 0
): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Verse of the Day',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
      });
    }

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const todayDayN = Math.floor((now.getTime() - startOfYear.getTime()) / 864e5);

    // Schedule the next 7 days at the user's chosen time with each day's unique promise verse
    for (let offset = 0; offset < 7; offset++) {
      const target = new Date(now);
      target.setDate(now.getDate() + offset);
      target.setHours(hour, minute, 0, 0);

      if (target.getTime() <= now.getTime()) continue;

      const promise = getPromiseForDayOfYear(todayDayN + offset);
      const bookIdx = bookIndexByName(promise.b);

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Today’s Promise · ${promise.b} ${promise.c}:${promise.v}`,
          body: promise.t,
          sound: 'default',
          data: {
            bookIdx,
            chapter: promise.c,
            verse: promise.v,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: target,
          channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
        },
      });
    }
  } catch {
    // Ignore notification scheduling errors in unsupported environments
  }
}
