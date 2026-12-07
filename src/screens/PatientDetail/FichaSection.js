import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Avatar, Badge, Button, Card } from '../../components';
import { rotuloEscolaridade, rotuloSexo } from '../../constants/options';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { calcularIdade } from '../../utils/calcularIdade';
import { formatISODateToBR } from '../../utils/formatadores';
import { aplicarMascaraCPF, aplicarMascaraTelefone } from '../../utils/mascaras';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Não informado'}</Text>
    </View>
  );
}

InfoRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
};

function FichaSection({ patient, onEdit, onDelete }) {
  const idadePaciente = useMemo(
    () => calcularIdade(patient.dataNascimento),
    [patient.dataNascimento],
  );

  const idadeResponsavel = useMemo(
    () =>
      patient.responsavel
        ? calcularIdade(patient.responsavel.dataNascimento)
        : { valido: false, texto: '' },
    [patient.responsavel],
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Card style={styles.headerCard}>
        <View style={styles.profileRow}>
          <Avatar
            name={patient.nome}
            size="lg"
            tone={idadePaciente.menorDeIdade ? 'accent' : 'primary'}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.patientName}>{patient.nome}</Text>
            <Text style={styles.patientAge}>{idadePaciente.texto || 'Idade não informada'}</Text>
            {idadePaciente.menorDeIdade ? (
              <View style={styles.badgeSpacer}>
                <Badge label="Menor de idade" variant="accent" />
              </View>
            ) : null}
          </View>
        </View>

        <Button
          title="Editar ficha"
          variant="outline"
          iconName="create-outline"
          onPress={onEdit}
          style={styles.editButton}
        />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Dados pessoais</Text>
        <InfoRow label="CPF" value={aplicarMascaraCPF(patient.cpf)} />
        <InfoRow label="RG" value={patient.rg} />
        <InfoRow
          label="Data de nascimento"
          value={
            patient.dataNascimento
              ? `${formatISODateToBR(patient.dataNascimento)} (${idadePaciente.texto})`
              : ''
          }
        />
        <InfoRow label="Sexo" value={rotuloSexo(patient.sexo)} />
        <InfoRow label="Escolaridade" value={rotuloEscolaridade(patient.escolaridade)} />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Contato e endereço</Text>
        <InfoRow label="Telefone" value={aplicarMascaraTelefone(patient.telefone)} />
        <InfoRow label="E-mail" value={patient.email} />
        <InfoRow label="Endereço" value={patient.endereco} />
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Informações clínicas</Text>
        <InfoRow label="Passa em médico?" value={patient.passaPorMedico ? 'Sim' : 'Não'} />
        {patient.passaPorMedico ? (
          <InfoRow
            label="Detalhes do acompanhamento"
            value={patient.detalhesMedico || 'Sem detalhes informados'}
          />
        ) : null}
        <InfoRow label="Toma medicação?" value={patient.tomaMedicacao ? 'Sim' : 'Não'} />
        {patient.tomaMedicacao ? (
          <InfoRow label="Medicação(ões)" value={patient.detalhesMedicacao} />
        ) : null}
        <InfoRow label="Motivo da consulta (queixa)" value={patient.motivoConsulta} />
      </Card>

      {idadePaciente.menorDeIdade && patient.responsavel ? (
        <Card variant="support" style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dados do responsável</Text>
            <Badge label="Responsável legal" variant="accent" />
          </View>

          <InfoRow label="Nome completo" value={patient.responsavel.nome} />
          <InfoRow label="CPF" value={aplicarMascaraCPF(patient.responsavel.cpf)} />
          <InfoRow label="RG" value={patient.responsavel.rg} />
          <InfoRow
            label="Data de nascimento"
            value={
              patient.responsavel.dataNascimento
                ? `${formatISODateToBR(patient.responsavel.dataNascimento)} (${idadeResponsavel.texto})`
                : ''
            }
          />
          <InfoRow label="Sexo" value={rotuloSexo(patient.responsavel.sexo)} />
          <InfoRow label="Telefone" value={aplicarMascaraTelefone(patient.responsavel.telefone)} />
          <InfoRow label="E-mail" value={patient.responsavel.email} />
          <InfoRow label="Endereço" value={patient.responsavel.endereco} />
        </Card>
      ) : null}

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Zona de risco</Text>
        <Text style={styles.dangerNotice}>
          A exclusão remove a ficha, as anotações e os questionários deste paciente de forma
          permanente.
        </Text>
        <Button
          title="Excluir paciente"
          variant="danger"
          iconName="trash-outline"
          onPress={onDelete}
        />
      </Card>
    </ScrollView>
  );
}

FichaSection.propTypes = {
  patient: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nome: PropTypes.string.isRequired,
    cpf: PropTypes.string,
    rg: PropTypes.string,
    dataNascimento: PropTypes.string,
    endereco: PropTypes.string,
    telefone: PropTypes.string,
    sexo: PropTypes.string,
    email: PropTypes.string,
    passaPorMedico: PropTypes.bool,
    detalhesMedico: PropTypes.string,
    tomaMedicacao: PropTypes.bool,
    detalhesMedicacao: PropTypes.string,
    escolaridade: PropTypes.string,
    motivoConsulta: PropTypes.string,
    responsavel: PropTypes.shape({
      nome: PropTypes.string,
      cpf: PropTypes.string,
      rg: PropTypes.string,
      dataNascimento: PropTypes.string,
      endereco: PropTypes.string,
      telefone: PropTypes.string,
      sexo: PropTypes.string,
      email: PropTypes.string,
    }),
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.MD,
    paddingBottom: SPACING.XXL,
  },
  headerCard: {
    marginBottom: SPACING.MD,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: SPACING.MD,
  },
  patientName: {
    ...TYPOGRAPHY.TITLE_SM,
  },
  patientAge: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XXS,
  },
  badgeSpacer: {
    marginTop: SPACING.XS,
  },
  editButton: {
    marginTop: SPACING.MD,
  },
  sectionCard: {
    marginBottom: SPACING.MD,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.SM,
  },
  sectionTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.SM,
  },
  dangerNotice: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.SM,
  },
  infoRow: {
    paddingVertical: SPACING.XS,
    borderBottomWidth: SIZES.BORDER_THIN,
    borderBottomColor: COLORS.BACKGROUND,
  },
  infoLabel: {
    ...TYPOGRAPHY.CAPTION,
    marginBottom: SPACING.XXS,
  },
  infoValue: {
    ...TYPOGRAPHY.BODY,
  },
});

export default React.memo(FichaSection);
