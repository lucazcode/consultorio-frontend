import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../theme';

function Badge({ label, variant = 'accent' }) {
  return (
    <View
      style={[
        styles.container,
        variant === 'support' && styles.supportContainer,
        variant === 'secondary' && styles.secondaryContainer,
      ]}
    >
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

Badge.propTypes = {
  label: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['accent', 'support', 'secondary']),
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.ACCENT,
    borderRadius: BORDER_RADIUS.PILL,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XXS,
  },
  supportContainer: {
    backgroundColor: COLORS.SUPPORT,
  },
  secondaryContainer: {
    backgroundColor: COLORS.SECONDARY,
  },
  text: {
    fontSize: FONT_SIZES.XS,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
    color: COLORS.TEXT_PRIMARY,
  },
});

export default React.memo(Badge);
