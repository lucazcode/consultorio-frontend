import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import PropTypes from 'prop-types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../theme';
import { formatDateToISO, formatISODateToBR, parseISODateLocal } from '../utils/formatadores';
import Button from './Button';

const aplicarMascaraData = (valor) => {
  const digitos = String(valor || '')
    .replace(/\D/g, '')
    .slice(0, 8);

  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 4) {
    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
};

function DateField({
  label,
  value,
  onChange,
  placeholder = 'Selecionar data',
  error = '',
  helperText = '',
  required = false,
  maximumDate = new Date(),
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [textoWeb, setTextoWeb] = useState(value ? formatISODateToBR(value) : '');

  const selectedDate = useMemo(() => parseISODateLocal(value) || new Date(2000, 0, 1), [value]);
  const [tempDate, setTempDate] = useState(selectedDate);

  const handleOpen = () => {
    setTempDate(selectedDate);
    setShowPicker(true);
  };

  const handleWebChange = (texto) => {
    const mascarado = aplicarMascaraData(texto);
    setTextoWeb(mascarado);

    if (mascarado.length < 10) {
      onChange('');
      return;
    }

    const data = parseISODateLocal(
      `${mascarado.slice(6, 10)}-${mascarado.slice(3, 5)}-${mascarado.slice(0, 2)}`,
    );

    if (!data || data > maximumDate) {
      onChange('');
      return;
    }

    onChange(formatDateToISO(data));
  };

  const handleAndroidChange = (event, date) => {
    setShowPicker(false);
    if (event.type === 'set' && date) {
      onChange(formatDateToISO(date));
    }
  };

  const handleIOSChange = (_event, date) => {
    if (date) {
      setTempDate(date);
    }
  };

  const handleIOSConfirm = () => {
    onChange(formatDateToISO(tempDate));
    setShowPicker(false);
  };

  const displayText = value ? formatISODateToBR(value) : placeholder;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>

      {Platform.OS === 'web' ? (
        <View style={[styles.trigger, Boolean(error) && styles.triggerError]}>
          <TextInput
            value={textoWeb}
            onChangeText={handleWebChange}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={COLORS.TEXT_SECONDARY}
            keyboardType="numeric"
            maxLength={10}
            accessibilityLabel={label}
            style={styles.webInput}
          />
          <Ionicons name="calendar-outline" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
        </View>
      ) : (
        <Pressable
          onPress={handleOpen}
          accessibilityRole="button"
          accessibilityLabel={`${label}. ${displayText}`}
          style={({ pressed }) => [
            styles.trigger,
            Boolean(error) && styles.triggerError,
            pressed && styles.triggerPressed,
          ]}
        >
          <Text style={[styles.triggerText, !value && styles.placeholderText]}>{displayText}</Text>
          <Ionicons name="calendar-outline" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
        </Pressable>
      )}

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}

      {showPicker && Platform.OS === 'android' ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          maximumDate={maximumDate}
          onChange={handleAndroidChange}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <Modal
          visible={showPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPicker(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{label}</Text>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                locale="pt-BR"
                maximumDate={maximumDate}
                onChange={handleIOSChange}
              />
              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  variant="outline"
                  onPress={() => setShowPicker(false)}
                  style={styles.modalButton}
                />
                <Button
                  title="Confirmar"
                  variant="primary"
                  onPress={handleIOSConfirm}
                  style={styles.modalButton}
                />
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

DateField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  helperText: PropTypes.string,
  required: PropTypes.bool,
  maximumDate: PropTypes.instanceOf(Date),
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
  },
  webInput: {
    ...TYPOGRAPHY.BODY,
    flex: 1,
    padding: 0,
  },
  placeholderText: {
    color: COLORS.TEXT_SECONDARY,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.OVERLAY,
    justifyContent: 'center',
    padding: SPACING.LG,
  },
  modalCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.LG,
    padding: SPACING.MD,
    ...SHADOWS.FLOATING,
  },
  modalTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    textAlign: 'center',
    marginBottom: SPACING.SM,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.SM,
    marginTop: SPACING.SM,
  },
  modalButton: {
    flex: 1,
  },
});

export default React.memo(DateField);
