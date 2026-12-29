import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { READING_FONTS } from '../theme';
import { ReadingFontKey } from '../types';
import { Icon } from './Icons';

interface FontPickerProps {
  value: ReadingFontKey;
  onChange: (key: ReadingFontKey) => void;
}

export const FontPicker: React.FC<FontPickerProps> = ({ value, onChange }) => {
  const { colors } = useApp();
  const [open, setOpen] = useState(false);

  const selected =
    READING_FONTS.find((f) => f.key === value) ?? READING_FONTS[0];

  return (
    <View>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.fill,
            borderColor: open ? colors.red : colors.line,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Font: ${selected.label}`}
      >
        <Text
          style={[
            styles.triggerText,
            { color: colors.fg, fontFamily: selected.family },
          ]}
          numberOfLines={1}
        >
          {selected.label}
        </Text>
        <View style={open ? styles.chevronUp : undefined}>
          <Icon name="chevronDown" size={18} color={colors.t2} strokeWidth={2} />
        </View>
      </Pressable>

      {open && (
        <View
          style={[
            styles.menu,
            {
              backgroundColor: colors.surf,
              borderColor: colors.line,
            },
          ]}
        >
          <ScrollView
            style={styles.menuScroll}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          >
            {READING_FONTS.map((font, idx) => {
              const active = font.key === value;
              return (
                <Pressable
                  key={font.key}
                  onPress={() => {
                    onChange(font.key);
                    setOpen(false);
                  }}
                  style={[
                    styles.option,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.line,
                    },
                    active && { backgroundColor: colors.tint },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: active ? colors.red : colors.fg,
                        fontFamily: font.family,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {font.label}
                  </Text>
                  {active && (
                    <Icon name="check" size={17} color={colors.red} strokeWidth={2.2} />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
  },
  triggerText: {
    fontSize: 15.5,
    flex: 1,
    marginRight: 8,
  },
  chevronUp: {
    transform: [{ rotate: '180deg' }],
  },
  menu: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  menuScroll: {
    maxHeight: 240,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  optionText: {
    fontSize: 15.5,
    flex: 1,
    marginRight: 8,
  },
});
