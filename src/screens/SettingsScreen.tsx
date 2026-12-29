import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Icon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { LANGS } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

export const SettingsScreen: React.FC = () => {
  const {
    colors,
    themeMode,
    setThemeMode,
    lang,
    setLang,
    fontSize,
    setFontSize,
    bibleLayout,
    setBibleLayout,
    parallelBible,
    setParallelBible,
    reminderEnabled,
    setReminderEnabled,
    reminderHour,
    reminderMinute,
    setReminderTime,
    resetPreferences,
    showToast,
    back,
  } = useApp();
  const insets = useSafeAreaInsets();
  const cardSurface = getCardSurface(colors);

  const [aboutOpen, setAboutOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const mm = m < 10 ? `0${m}` : `${m}`;
    return `${h12}:${mm} ${period}`;
  };

  const shiftReminderMinutes = (delta: number) => {
    const total = (reminderHour * 60 + reminderMinute + delta + 1440) % 1440;
    setReminderTime(Math.floor(total / 60), total % 60);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset All Preferences',
      'Restore theme, reading font size, Bible translation, and layout to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetPreferences();
            showToast('Preferences reset');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 48,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Settings" showBack onBack={back} />

      {/* Appearance */}
      <Text style={[styles.sectionHeader, { color: colors.t2 }]}>
        APPEARANCE
      </Text>
      <View style={[styles.groupCard, cardSurface]}>
        <Pressable
          onPress={() => setThemeMode('light')}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.rowInner}>
            <View style={[styles.badge, { backgroundColor: 'rgba(255,149,0,0.16)' }]}>
              <Icon name="sun" size={16} color="#FF9500" strokeWidth={2} />
            </View>
            <Text style={[styles.rowText, { color: colors.fg }]}>Light</Text>
            {themeMode === 'light' && (
              <Icon name="check" size={18} color={colors.red} strokeWidth={2.4} />
            )}
          </View>
          <View style={[styles.divider, { backgroundColor: colors.line }]} />
        </Pressable>

        <Pressable
          onPress={() => setThemeMode('dark')}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.rowInner}>
            <View style={[styles.badge, { backgroundColor: 'rgba(175,82,222,0.16)' }]}>
              <Icon name="moon" size={16} color="#AF52DE" strokeWidth={2} />
            </View>
            <Text style={[styles.rowText, { color: colors.fg }]}>Dark</Text>
            {themeMode === 'dark' && (
              <Icon name="check" size={18} color={colors.red} strokeWidth={2.4} />
            )}
          </View>
        </Pressable>
      </View>

      {/* Reading Preferences */}
      <Text style={[styles.sectionHeader, { color: colors.t2 }]}>
        READING
      </Text>
      <View style={[styles.groupCard, cardSurface, styles.paddedCard]}>
        <Text style={[styles.subLabel, { color: colors.t2 }]}>
          Bible Translation
        </Text>
        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
          {LANGS.map((l) => {
            const isOn = l.c === lang;
            return (
              <Pressable
                key={l.c}
                onPress={() => setLang(l.c)}
                style={[
                  styles.segBtn,
                  isOn && [styles.segBtnOn, { backgroundColor: colors.surf }],
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: colors.fg },
                    isOn && { fontFamily: FONTS.sansSemi },
                  ]}
                >
                  {l.n}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.subLabel, { color: colors.t2, marginTop: 14 }]}>
          Bilingual Parallel View (EN + TA)
        </Text>
        <View style={styles.switchInlineRow}>
          <Text style={[styles.switchInlineLabel, { color: colors.fg }]}>
            Show both translations per verse
          </Text>
          <Switch
            value={parallelBible}
            onValueChange={setParallelBible}
            trackColor={{ false: colors.fill, true: colors.red }}
            thumbColor="#FFFFFF"
          />
        </View>

        <Text style={[styles.subLabel, { color: colors.t2, marginTop: 14 }]}>
          Verse Layout
        </Text>
        <View style={[styles.seg, { backgroundColor: colors.fill }]}>
          <Pressable
            onPress={() => setBibleLayout('lines')}
            style={[
              styles.segBtn,
              bibleLayout === 'lines' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                bibleLayout === 'lines' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              Verse by verse
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setBibleLayout('flow')}
            style={[
              styles.segBtn,
              bibleLayout === 'flow' && [
                styles.segBtnOn,
                { backgroundColor: colors.surf },
              ],
            ]}
          >
            <Text
              style={[
                styles.segText,
                { color: colors.fg },
                bibleLayout === 'flow' && { fontFamily: FONTS.sansSemi },
              ]}
            >
              Paragraph
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.subLabel, { color: colors.t2, marginTop: 14 }]}>
          Text Size
        </Text>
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
      </View>

      {/* Daily Promise Notification */}
      <Text style={[styles.sectionHeader, { color: colors.t2 }]}>
        DAILY PROMISE REMINDER
      </Text>
      <View style={[styles.groupCard, cardSurface]}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.rowText, { color: colors.fg }]}>
              Verse of the Day
            </Text>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: colors.fill, true: colors.red }}
              thumbColor="#FFFFFF"
            />
          </View>
          {reminderEnabled && (
            <View style={[styles.dividerFlat, { backgroundColor: colors.line }]} />
          )}
        </View>

        {reminderEnabled && (
          <View style={styles.row}>
            <View style={styles.rowInner}>
              <Text style={[styles.rowText, { color: colors.fg }]}>
                Reminder Time
              </Text>
              <View style={styles.timeStepper}>
                <Pressable
                  onPress={() => shiftReminderMinutes(-30)}
                  style={({ pressed }) => [
                    styles.stepBtn,
                    { backgroundColor: colors.fill },
                    pressed && { opacity: 0.6 },
                  ]}
                >
                  <Text style={[styles.stepBtnText, { color: colors.fg }]}>
                    −
                  </Text>
                </Pressable>
                <Text style={[styles.timeValue, { color: colors.red }]}>
                  {formatTime(reminderHour, reminderMinute)}
                </Text>
                <Pressable
                  onPress={() => shiftReminderMinutes(30)}
                  style={({ pressed }) => [
                    styles.stepBtn,
                    { backgroundColor: colors.fill },
                    pressed && { opacity: 0.6 },
                  ]}
                >
                  <Text style={[styles.stepBtnText, { color: colors.fg }]}>
                    +
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* About Us & Privacy Policy (all inside Settings) */}
      <Text style={[styles.sectionHeader, { color: colors.t2 }]}>
        ABOUT & PRIVACY
      </Text>
      <View style={[styles.groupCard, cardSurface]}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={[styles.rowText, { color: colors.fg }]}>Version</Text>
            <Text style={[styles.trailingValue, { color: colors.t2 }]}>
              3.0.0
            </Text>
          </View>
          <View style={[styles.dividerFlat, { backgroundColor: colors.line }]} />
        </View>

        {/* About Us expandable */}
        <Pressable
          onPress={() => setAboutOpen((prev) => !prev)}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.rowInner}>
            <Text style={[styles.rowText, { color: colors.fg }]}>About Us</Text>
            <Icon
              name={aboutOpen ? 'chevronDown' : 'next'}
              size={15}
              color={colors.t3}
              strokeWidth={2.2}
            />
          </View>
        </Pressable>
        {aboutOpen && (
          <View style={styles.expandBody}>
            <Text style={[styles.expandTitle, { color: colors.fg }]}>
              Salvation Army Hymns
            </Text>
            <Text style={[styles.expandText, { color: colors.t2 }]}>
              Developed by SAY group for The Salvation Army · Sion Tamil Corps,
              Mumbai.{'\n\n'}Includes English & Tamil Salvation Army Hymnals,
              Christian Tamil Songs, the KJV & BSI Tamil Bibles, the 11
              Articles of Faith, and 365 Daily Promise Verses.
            </Text>
          </View>
        )}
        <View style={[styles.dividerFlat, { backgroundColor: colors.line }]} />

        {/* Privacy Policy expandable */}
        <Pressable
          onPress={() => setPrivacyOpen((prev) => !prev)}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.rowInner}>
            <Text style={[styles.rowText, { color: colors.fg }]}>
              Privacy Policy
            </Text>
            <Icon
              name={privacyOpen ? 'chevronDown' : 'next'}
              size={15}
              color={colors.t3}
              strokeWidth={2.2}
            />
          </View>
        </Pressable>
        {privacyOpen && (
          <View style={styles.expandBody}>
            <Text style={[styles.expandTitle, { color: colors.fg }]}>
              Offline & Private by Design
            </Text>
            <Text style={[styles.expandText, { color: colors.t2 }]}>
              Salvation Army Hymns works completely offline. All Bible texts,
              songbooks, doctrines, bookmarks, verse highlights, and reading
              preferences are stored locally on your device.{'\n\n'}We do not
              collect, track, sell, or transmit any personal data, analytics,
              or usage information to external servers. Daily Verse of the Day
              reminders are scheduled locally on your device only.
            </Text>
          </View>
        )}
      </View>

      {/* Reset Preferences */}
      <Text style={[styles.sectionHeader, { color: colors.t2 }]}>DATA</Text>
      <View style={[styles.groupCard, cardSurface]}>
        <Pressable
          onPress={handleReset}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.65 }]}
        >
          <View style={styles.rowInner}>
            <Text style={[styles.rowText, { color: colors.red }]}>
              Reset All Preferences
            </Text>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeader: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11.5,
    letterSpacing: 0.55,
    marginTop: 22,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  groupCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  paddedCard: {
    padding: 16,
  },
  row: {
    paddingLeft: 16,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingRight: 16,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    flex: 1,
  },
  trailingValue: {
    fontFamily: FONTS.sans,
    fontSize: 15,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
  dividerFlat: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  expandBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 2,
  },
  expandTitle: {
    fontFamily: FONTS.sansSemi,
    fontSize: 14.5,
    marginBottom: 6,
  },
  expandText: {
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    lineHeight: 20,
  },
  subLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    marginBottom: 8,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 9,
    padding: 2,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 7,
    alignItems: 'center',
  },
  segBtnOn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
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
  switchInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchInlineLabel: {
    fontFamily: FONTS.sans,
    fontSize: 15,
    flex: 1,
  },
  timeStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 17,
    lineHeight: 20,
  },
  timeValue: {
    fontFamily: FONTS.sansSemi,
    fontSize: 14.5,
    minWidth: 74,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
