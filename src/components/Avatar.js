import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SIZES } from '../theme';
import { obterIniciais } from '../utils/formatadores';

function Avatar({ name, size = 'md', tone = 'primary' }) {
  const dimension =
    size === 'sm' ? SIZES.AVATAR_SM : size === 'lg' ? SIZES.AVATAR_LG : SIZES.AVATAR_MD;
  const fontSize = size === 'sm' ? FONT_SIZES.SM : size === 'lg' ? FONT_SIZES.XL : FONT_SIZES.MD;

  const containerStyle = [
    styles.container,
    tone === 'accent' ? styles.accentTone : styles.primaryTone,
    { width: dimension, height: dimension },
  ];

  const textStyle = [
    styles.text,
    tone === 'accent' ? styles.accentText : styles.primaryText,
    { fontSize },
  ];

  return (
    <View
      style={containerStyle}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Avatar com iniciais de ${name}`}
    >
      <Text style={textStyle}>{obterIniciais(name)}</Text>
    </View>
  );
}

Avatar.propTypes = {
  name: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  tone: PropTypes.oneOf(['primary', 'accent']),
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryTone: {
    backgroundColor: COLORS.SECONDARY,
  },
  accentTone: {
    backgroundColor: COLORS.ACCENT,
  },
  text: {
    fontWeight: FONT_WEIGHTS.BOLD,
  },
  primaryText: {
    color: COLORS.TEXT_PRIMARY,
  },
  accentText: {
    color: COLORS.TEXT_PRIMARY,
  },
});

export default React.memo(Avatar);
