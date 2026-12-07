import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../theme';
import Button from './Button';

function EmptyState({
  iconName = 'folder-open-outline',
  title,
  description = '',
  actionLabel = '',
  onAction = null,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={iconName} size={SIZES.ICON_XL} color={COLORS.PRIMARY} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="primary" style={styles.button} />
      ) : null}
    </View>
  );
}

EmptyState.propTypes = {
  iconName: PropTypes.string,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.XXL,
    paddingHorizontal: SPACING.LG,
  },
  iconCircle: {
    width: SIZES.AVATAR_LG + SPACING.LG,
    height: SIZES.AVATAR_LG + SPACING.LG,
    borderRadius: BORDER_RADIUS.PILL,
    backgroundColor: COLORS.SUPPORT,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.MD,
  },
  title: {
    ...TYPOGRAPHY.TITLE_SM,
    textAlign: 'center',
    marginBottom: SPACING.XS,
  },
  description: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  button: {
    marginTop: SPACING.XS,
  },
});

export default React.memo(EmptyState);
