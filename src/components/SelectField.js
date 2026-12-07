import React, { useCallback, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../theme';

function SelectField({
  label,
  value,
  options,
  onSelect,
  placeholder = 'Selecione uma opção',
  error = '',
  required = false,
}) {
  const [visible, setVisible] = useState(false);

  const selectedOption = options.find((item) => item.value === value);

  const handleSelect = useCallback(
    (itemValue) => {
      onSelect(itemValue);
      setVisible(false);
    },
    [onSelect],
  );

  const renderOption = useCallback(
    ({ item }) => {
      const isSelected = item.value === value;
      return (
        <Pressable
          onPress={() => handleSelect(item.value)}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          accessibilityState={{ selected: isSelected }}
          style={({ pressed }) => [
            styles.optionItem,
            isSelected && styles.optionItemSelected,
            pressed && styles.optionItemPressed,
          ]}
        >
          <Text style={styles.optionText}>{item.label}</Text>
          {isSelected ? (
            <Ionicons name="checkmark" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
          ) : null}
        </Pressable>
      );
    },
    [handleSelect, value],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>

      <Pressable
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${selectedOption ? selectedOption.label : placeholder}`}
        style={({ pressed }) => [
          styles.trigger,
          Boolean(error) && styles.triggerError,
          pressed && styles.triggerPressed,
        ]}
      >
        <Text
          style={[styles.triggerText, !selectedOption && styles.placeholderText]}
          numberOfLines={1}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
      </Pressable>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setVisible(false)}
          accessibilityRole="button"
          accessibilityLabel="Fechar seleção"
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <Pressable
                onPress={() => setVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Fechar lista de opções"
                style={styles.closeButton}
              >
                <Ionicons name="close" size={SIZES.ICON_MD} color={COLORS.PRIMARY} />
              </Pressable>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={renderOption}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

SelectField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onSelect: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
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
  trigger: {
    minHeight: SIZES.INPUT_HEIGHT,
    backgroundColor: COLORS.SURFACE,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    borderRadius: BORDER_RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerError: {
    borderColor: COLORS.ERROR,
    borderWidth: SIZES.BORDER_MEDIUM,
  },
  triggerPressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  triggerText: {
    ...TYPOGRAPHY.BODY,
    flex: 1,
    marginRight: SPACING.XS,
  },
  placeholderText: {
    color: COLORS.TEXT_SECONDARY,
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    marginTop: SPACING.XXS,
  },
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.OVERLAY,
    justifyContent: 'center',
    padding: SPACING.LG,
  },
  modalCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.LG,
    maxHeight: '70%',
    padding: SPACING.MD,
    ...SHADOWS.FLOATING,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.SM,
  },
  modalTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    flex: 1,
  },
  closeButton: {
    width: SIZES.MIN_TOUCH_SIZE,
    height: SIZES.MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionItem: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.SM,
    borderRadius: BORDER_RADIUS.SM,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionItemSelected: {
    backgroundColor: COLORS.SUPPORT,
  },
  optionItemPressed: {
    backgroundColor: COLORS.SECONDARY,
  },
  optionText: {
    ...TYPOGRAPHY.BODY,
    flex: 1,
  },
  separator: {
    height: SIZES.BORDER_THIN,
    backgroundColor: COLORS.BACKGROUND,
  },
});

export default React.memo(SelectField);
