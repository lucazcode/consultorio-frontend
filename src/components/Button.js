import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SIZES, SPACING } from '../theme';

function Button({
  title,
  onPress,
  variant = 'primary',
  iconName = null,
  disabled = false,
  loading = false,
  accessibilityLabel = '',
  style = null,
}) {
  const isDisabled = disabled || loading;

  const textColor =
    variant === 'primary' || variant === 'danger' ? COLORS.SURFACE : COLORS.TEXT_PRIMARY;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'accent' && styles.accent,
        variant === 'outline' && styles.outline,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.content}>
          {iconName ? (
            <Ionicons name={iconName} size={SIZES.ICON_SM} color={textColor} style={styles.icon} />
          ) : null}
          <Text
            style={[
              styles.label,
              variant === 'primary' || variant === 'danger' ? styles.labelLight : styles.labelDark,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

Button.propTypes = {
  title: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'accent', 'outline', 'ghost', 'danger']),
  iconName: PropTypes.string,
  disabled: PropTypes.bool,
  loading: PropTypes.bool,
  accessibilityLabel: PropTypes.string,
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};

const styles = StyleSheet.create({
  base: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    minWidth: SIZES.MIN_TOUCH_SIZE,
    borderRadius: BORDER_RADIUS.MD,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: COLORS.PRIMARY,
  },
  secondary: {
    backgroundColor: COLORS.SECONDARY,
  },
  accent: {
    backgroundColor: COLORS.ACCENT,
  },
  outline: {
    backgroundColor: COLORS.SURFACE,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
  },
  ghost: {
    backgroundColor: 'transparent',
    paddingHorizontal: SPACING.SM,
  },
  danger: {
    backgroundColor: COLORS.ERROR,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: SPACING.XS,
  },
  label: {
    fontSize: FONT_SIZES.MD,
    fontWeight: FONT_WEIGHTS.SEMIBOLD,
  },
  labelLight: {
    color: COLORS.SURFACE,
  },
  labelDark: {
    color: COLORS.TEXT_PRIMARY,
  },
});

export default React.memo(Button);
