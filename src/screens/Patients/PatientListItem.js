import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge } from '../../components';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { calcularIdade } from '../../utils/calcularIdade';
import { aplicarMascaraTelefone } from '../../utils/mascaras';

function PatientListItem({ patient, onPress }) {
  const idadeInfo = useMemo(() => calcularIdade(patient.dataNascimento), [patient.dataNascimento]);

  return (
    <Pressable
      onPress={() => onPress(patient.id)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ficha de ${patient.nome}, ${idadeInfo.texto || 'idade não informada'}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Avatar name={patient.nome} size="md" tone={idadeInfo.menorDeIdade ? 'accent' : 'primary'} />

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {patient.nome}
          </Text>
        </View>

        <Text style={styles.metaText} numberOfLines={1}>
          {idadeInfo.texto || 'Data de nascimento não informada'}
        </Text>

        <View style={styles.phoneRow}>
          <Ionicons name="call-outline" size={SIZES.ICON_SM - 4} color={COLORS.PRIMARY} />
          <Text style={styles.phoneText} numberOfLines={1}>
            {patient.telefone ? aplicarMascaraTelefone(patient.telefone) : 'Sem telefone'}
          </Text>
        </View>

        {idadeInfo.menorDeIdade ? (
          <View style={styles.badgeContainer}>
            <Badge label="Menor de idade" variant="accent" />
          </View>
        ) : null}
      </View>

      <Ionicons name="chevron-forward" size={SIZES.ICON_MD} color={COLORS.SECONDARY} />
    </Pressable>
  );
}

PatientListItem.propTypes = {
  patient: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nome: PropTypes.string.isRequired,
    dataNascimento: PropTypes.string.isRequired,
    telefone: PropTypes.string,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  card: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.LG,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    padding: SPACING.MD,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.CARD,
  },
  cardPressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  info: {
    flex: 1,
    marginHorizontal: SPACING.SM,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...TYPOGRAPHY.SUBTITLE,
    flex: 1,
  },
  metaText: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XXS,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.XXS,
  },
  phoneText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: SPACING.XXS,
  },
  badgeContainer: {
    marginTop: SPACING.XS,
  },
});

export default React.memo(PatientListItem);
