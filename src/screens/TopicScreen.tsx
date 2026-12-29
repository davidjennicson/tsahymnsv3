import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { DOCTRINES_EN } from '../constants/data';
import { useApp } from '../context/AppContext';
import { FONTS, getCardSurface } from '../theme';

interface TopicScreenProps {
  topicIdx: number;
}

export const TopicScreen: React.FC<TopicScreenProps> = ({ topicIdx }) => {
  const { colors, back } = useApp();
  const insets = useSafeAreaInsets();
  const text = DOCTRINES_EN[topicIdx] || '';
  const cardSurface = getCardSurface(colors);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 108,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title={`Doctrine ${topicIdx + 1}`} showBack onBack={back} />

      <View style={[styles.note, cardSurface]}>
        <Text style={[styles.noteText, { color: colors.fg }]}>
          {text}
        </Text>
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
  note: {
    borderRadius: 16,
    padding: 18,
    marginTop: 18,
  },
  noteText: {
    fontFamily: FONTS.sans,
    fontSize: 15.5,
    lineHeight: 22.5,
  },
});
