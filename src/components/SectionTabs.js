import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SIZES, SPACING } from '../theme';

function SectionTabs({ tabs, activeTab, onChangeTab }) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChangeTab(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Seção ${tab.label}`}
            style={({ pressed }) => [
              styles.tab,
              isActive && styles.activeTab,
              pressed && !isActive && styles.pressedTab,
            ]}
          >
            <Text style={[styles.label, isActive ? styles.activeLabel : styles.inactiveLabel]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

SectionTabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChangeTab: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.SURFACE,
    borderBottomWidth: SIZES.BORDER_THIN,
    borderBottomColor: COLORS.SECONDARY,
  },
  tab: {
    flex: 1,
    minHeight: SIZES.MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.SM,
    borderBottomWidth: SIZES.BORDER_ACCENT,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.PRIMARY,
    backgroundColor: COLORS.SUPPORT,
  },
  pressedTab: {
    backgroundColor: COLORS.BACKGROUND,
  },
  label: {
    fontSize: FONT_SIZES.MD,
  },
  activeLabel: {
    color: COLORS.PRIMARY,
    fontWeight: FONT_WEIGHTS.BOLD,
  },
  inactiveLabel: {
    color: COLORS.SECONDARY,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
  },
});

export default React.memo(SectionTabs);
