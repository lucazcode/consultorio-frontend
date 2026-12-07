import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

function Input({
  label = '',
  value,
  onChangeText,
  onBlur = null,
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  multiline = false,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  rightIconName = null,
  onRightIconPress = null,
  rightIconLabel = '',
  leftIconName = null,
  accessibilityLabel = '',
  editable = true,
  maxLength = null,
  inputStyle = null,
  containerStyle = null,
}) {
  const hasError = Boolean(error);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          hasError && styles.inputWrapperError,
          !editable && styles.disabledWrapper,
          inputStyle,
        ]}
      >
        {leftIconName ? (
          <Ionicons
            name={leftIconName}
            size={SIZES.ICON_SM}
            color={COLORS.PRIMARY}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={COLORS.TEXT_SECONDARY}
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          maxLength={maxLength}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          style={[styles.input, multiline && styles.multilineInput]}
        />

        {rightIconName && onRightIconPress ? (
          <Pressable
            onPress={onRightIconPress}
            accessibilityRole="button"
            accessibilityLabel={rightIconLabel || 'Ação do campo'}
            style={({ pressed }) => [styles.rightIconButton, pressed && styles.pressed]}
          >
            <Ionicons name={rightIconName} size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

Input.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChangeText: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  helperText: PropTypes.string,
  required: PropTypes.bool,
  multiline: PropTypes.bool,
  secureTextEntry: PropTypes.bool,
  keyboardType: PropTypes.string,
  autoCapitalize: PropTypes.oneOf(['none', 'sentences', 'words', 'characters']),
  rightIconName: PropTypes.string,
  onRightIconPress: PropTypes.func,
  rightIconLabel: PropTypes.string,
  leftIconName: PropTypes.string,
  accessibilityLabel: PropTypes.string,
  editable: PropTypes.bool,
  maxLength: PropTypes.number,
  inputStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  containerStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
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
  inputWrapper: {
    minHeight: SIZES.INPUT_HEIGHT,
    backgroundColor: COLORS.SURFACE,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    borderRadius: BORDER_RADIUS.MD,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.SM,
  },
  multilineWrapper: {
    minHeight: SIZES.TEXTAREA_MIN_HEIGHT,
    alignItems: 'flex-start',
    paddingVertical: SPACING.SM,
  },
  inputWrapperError: {
    borderColor: COLORS.ERROR,
    borderWidth: SIZES.BORDER_MEDIUM,
  },
  disabledWrapper: {
    opacity: 0.65,
  },
  leftIcon: {
    marginRight: SPACING.XS,
  },
  input: {
    ...TYPOGRAPHY.BODY,
    flex: 1,
    minHeight: SIZES.MIN_TOUCH_SIZE,
    paddingVertical: SPACING.XS,
  },
  multilineInput: {
    minHeight: SIZES.TEXTAREA_MIN_HEIGHT - SPACING.MD,
  },
  rightIconButton: {
    width: SIZES.MIN_TOUCH_SIZE,
    height: SIZES.MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -SPACING.XS,
    borderRadius: BORDER_RADIUS.SM,
  },
  pressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    marginTop: SPACING.XXS,
  },
  helperText: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.XXS,
  },
});

export default React.memo(Input);
