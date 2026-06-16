import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppTheme, Colors } from '@/constants/theme';

export type ViewMode = 'board' | 'list';

type ViewSwitcherProps = {
  onChange: (mode: ViewMode) => void;
  value: ViewMode;
};

const options: { label: string; value: ViewMode }[] = [
  { label: 'Board', value: 'board' },
  { label: 'List', value: 'list' },
];

export function ViewSwitcher({ onChange, value }: ViewSwitcherProps) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.option,
              isSelected && styles.selectedOption,
              pressed && !isSelected && styles.pressedOption,
            ]}
            onPress={() => onChange(option.value)}>
            <Text
              selectable
              style={[styles.optionText, isSelected && styles.selectedOptionText]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderWidth: 1,
    borderRadius: AppTheme.radius.pill,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
  option: {
    borderRadius: AppTheme.radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  selectedOption: {
    backgroundColor: Colors.light.primary,
    boxShadow: '0 2px 6px rgba(249, 115, 22, 0.18)',
  },
  optionText: {
    color: Colors.light.primaryDeep,
    fontSize: 13,
    fontWeight: '800',
  },
  selectedOptionText: {
    color: Colors.light.white,
  },
  pressedOption: {
    backgroundColor: Colors.light.primarySoft,
  },
});
