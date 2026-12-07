import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

function Header({ title, subtitle = '', onBack = null, rightAction = null }) {
  return (
    <View style={styles.container}>
      <View style={styles.leftSlot}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Voltar para a tela anterior"
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={SIZES.ICON_MD} color={COLORS.SURFACE} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightSlot}>{rightAction}</View>
    </View>
  );
}

Header.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  onBack: PropTypes.func,
  rightAction: PropTypes.node,
};

const styles = StyleSheet.create({
  container: {
    minHeight: SIZES.HEADER_HEIGHT,
    backgroundColor: COLORS.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
  },
  leftSlot: {
    minWidth: SIZES.MIN_TOUCH_SIZE,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backButton: {
    width: SIZES.MIN_TOUCH_SIZE,
    height: SIZES.MIN_TOUCH_SIZE,
    borderRadius: BORDER_RADIUS.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: COLORS.SECONDARY,
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: SPACING.XS,
  },
  title: {
    ...TYPOGRAPHY.TITLE_SM,
    color: COLORS.SURFACE,
  },
  subtitle: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.SUPPORT,
  },
  rightSlot: {
    minWidth: SIZES.MIN_TOUCH_SIZE,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});

export default React.memo(Header);
