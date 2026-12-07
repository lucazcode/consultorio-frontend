import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

function RadioGroup({ label, options, value, onChange, error = '', required = false }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>

      <View style={styles.optionsRow}>
        {options.map((option) => {
          const isSelected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${label}: ${option.label}`}
              style={({ pressed }) => [
                styles.option,
                isSelected && styles.optionSelected,
                pressed && styles.optionPressed,
              ]}
            >
              <View style={[styles.circle, isSelected && styles.circleSelected]}>
                {isSelected ? <View style={styles.innerDot} /> : null}
              </View>
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

RadioGroup.propTypes = {
  label: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    }),
  ).isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  error: PropTypes.string,
  required: PropTypes.bool,
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.MD,
  },
  label: {
    ...TYPOGRAPHY.LABEL,
    marginBottom: SPACING.XS,
  },
  requiredMark: {
    color: COLORS.ERROR,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.XS,
  },
  option: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    borderRadius: BORDER_RADIUS.MD,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.XS,
  },
  optionSelected: {
    backgroundColor: COLORS.SUPPORT,
    borderColor: COLORS.PRIMARY,
    borderWidth: SIZES.BORDER_MEDIUM,
  },
  optionPressed: {
    backgroundColor: COLORS.SECONDARY,
  },
  circle: {
    width: SIZES.ICON_SM,
    height: SIZES.ICON_SM,
    borderRadius: BORDER_RADIUS.PILL,
    borderWidth: SIZES.BORDER_MEDIUM,
    borderColor: COLORS.SECONDARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.XS,
  },
  circleSelected: {
    borderColor: COLORS.PRIMARY,
  },
  innerDot: {
    width: SPACING.XS,
    height: SPACING.XS,
    borderRadius: BORDER_RADIUS.PILL,
    backgroundColor: COLORS.PRIMARY,
  },
  optionLabel: {
    ...TYPOGRAPHY.BODY_SM,
  },
  optionLabelSelected: {
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    marginTop: SPACING.XXS,
  },
});

export default React.memo(RadioGroup);
