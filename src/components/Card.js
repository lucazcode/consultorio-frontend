import React from 'react';
import { StyleSheet, View } from 'react-native';
import PropTypes from 'prop-types';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING } from '../theme';

function Card({ children, variant = 'default', style = null }) {
  return (
    <View style={[styles.card, variant === 'support' && styles.supportCard, style]}>
      {children}
    </View>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['default', 'support']),
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.LG,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    padding: SPACING.MD,
    ...SHADOWS.CARD,
  },
  supportCard: {
    backgroundColor: COLORS.SUPPORT,
    borderColor: COLORS.SECONDARY,
  },
});

export default React.memo(Card);
