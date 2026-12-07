import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge, Button, Card } from '../../components';
import { usePatients } from '../../context/PatientsContext';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { calcularIdade } from '../../utils/calcularIdade';
import { avisar } from '../../utils/dialogo';
import { formatDateTimeBR } from '../../utils/formatadores';
import { aplicarMascaraTelefone } from '../../utils/mascaras';

const LIMITE_ANOTACAO = 5000;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function ProntuarioSection({ patient, onOpenQuestionnaires }) {
  const { width } = useWindowDimensions();
  const isWideLayout = width >= SIZES.BREAKPOINT_TABLET;

  const { adicionarAnotacao } = usePatients();
  const [novaAnotacao, setNovaAnotacao] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [infoExpanded, setInfoExpanded] = useState(false);

  const idadeInfo = useMemo(() => calcularIdade(patient.dataNascimento), [patient.dataNascimento]);

  const anotacoesOrdenadas = useMemo(() => {
    const lista = patient.anotacoes || [];
    return [...lista].sort(
      (a, b) => new Date(b.criadaEm).getTime() - new Date(a.criadaEm).getTime(),
    );
  }, [patient.anotacoes]);

  const handleToggleInfo = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInfoExpanded((prev) => !prev);
  }, []);

  const handleSaveNote = useCallback(async () => {
    if (!novaAnotacao.trim()) {
      return;
    }

    setSavingNote(true);
    try {
      await adicionarAnotacao(patient.id, novaAnotacao);
      setNovaAnotacao('');
    } catch (error) {
      avisar('Erro', error.message || 'Não foi possível salvar a anotação.');
    } finally {
      setSavingNote(false);
    }
  }, [adicionarAnotacao, novaAnotacao, patient.id]);

  const renderNoteItem = useCallback(
    ({ item }) => (
      <Card style={styles.noteCard}>
        <View style={styles.noteHeader}>
          <Ionicons name="time-outline" size={SIZES.ICON_SM - 2} color={COLORS.PRIMARY} />
          <Text style={styles.noteDate}>{formatDateTimeBR(item.criadaEm)}</Text>
        </View>
        <Text style={styles.noteBody}>{item.texto}</Text>
      </Card>
    ),
    [],
  );

  const renderEmptyNotes = useCallback(
    () => (
      <Card style={styles.emptyNotesCard}>
        <Text style={styles.emptyNotesText}>
          Nenhuma anotação registrada ainda. Escreva acima e toque em "Salvar anotação".
        </Text>
      </Card>
    ),
    [],
  );

  const patientSummaryContent = (
    <View style={styles.summaryDetails}>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Telefone</Text>
        <Text style={styles.summaryValue}>
          {patient.telefone ? aplicarMascaraTelefone(patient.telefone) : 'Não informado'}
        </Text>
      </View>

      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Medicação</Text>
        <Text style={styles.summaryValue}>
          {patient.tomaMedicacao
            ? patient.detalhesMedicacao || 'Sim (sem detalhes)'
            : 'Não utiliza medicação'}
        </Text>
      </View>

      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Motivo da consulta</Text>
        <Text style={styles.summaryValue} numberOfLines={4}>
          {patient.motivoConsulta || 'Não informado'}
        </Text>
      </View>
    </View>
  );

  const patientInfoBlock = (
    <Card style={styles.panelCard}>
      {isWideLayout ? (
        <>
          <View style={styles.wideAvatarHeader}>
            <Avatar
              name={patient.nome}
              size="md"
              tone={idadeInfo.menorDeIdade ? 'accent' : 'primary'}
            />
            <Text style={styles.summaryName}>{patient.nome}</Text>
            <Text style={styles.summaryAge}>{idadeInfo.texto}</Text>
            {idadeInfo.menorDeIdade ? (
              <View style={styles.badgeSpacer}>
                <Badge label="Menor de idade" variant="accent" />
              </View>
            ) : null}
          </View>
          {patientSummaryContent}
        </>
      ) : (
        <>
          <Pressable
            onPress={handleToggleInfo}
            accessibilityRole="button"
            accessibilityLabel={
              infoExpanded
                ? 'Ocultar informações breves do paciente'
                : 'Expandir informações breves do paciente'
            }
            accessibilityState={{ expanded: infoExpanded }}
            style={styles.collapsibleHeader}
          >
            <Avatar
              name={patient.nome}
              size="sm"
              tone={idadeInfo.menorDeIdade ? 'accent' : 'primary'}
            />
            <View style={styles.collapsibleTitleBox}>
              <Text style={styles.collapsibleName} numberOfLines={1}>
                {patient.nome}
              </Text>
              <Text style={styles.collapsibleSubtitle}>{idadeInfo.texto}</Text>
            </View>
            <Ionicons
              name={infoExpanded ? 'chevron-up' : 'chevron-down'}
              size={SIZES.ICON_MD}
              color={COLORS.PRIMARY}
            />
          </Pressable>
          {infoExpanded ? patientSummaryContent : null}
        </>
      )}
    </Card>
  );

  const notesEditorBlock = (
    <View style={styles.editorSection}>
      <Card style={styles.panelCard}>
        <Text style={styles.panelTitle}>Anotações da sessão</Text>
        <TextInput
          value={novaAnotacao}
          onChangeText={setNovaAnotacao}
          placeholder="Registre observações clínicas, evoluções e encaminhamentos..."
          placeholderTextColor={COLORS.TEXT_SECONDARY}
          multiline
          maxLength={LIMITE_ANOTACAO}
          textAlignVertical="top"
          accessibilityLabel="Campo de anotações do prontuário"
          style={styles.notesInput}
        />
        <Text style={styles.notesCounter}>
          {novaAnotacao.length}/{LIMITE_ANOTACAO}
        </Text>
        <Button
          title="Salvar anotação"
          variant="primary"
          iconName="save-outline"
          onPress={handleSaveNote}
          disabled={!novaAnotacao.trim()}
          loading={savingNote}
          style={styles.saveNoteButton}
        />
      </Card>

      <Text style={styles.historyTitle}>Anotações anteriores ({anotacoesOrdenadas.length})</Text>
    </View>
  );

  const questionnairesBlock = (
    <Card style={styles.panelCard}>
      <Pressable
        onPress={onOpenQuestionnaires}
        accessibilityRole="button"
        accessibilityLabel="Abrir tela de questionários aplicados"
        style={({ pressed }) => [
          styles.questionnaireHeader,
          pressed && styles.questionnaireHeaderPressed,
        ]}
      >
        <Text style={styles.panelTitleInline}>Questionários aplicados</Text>
        <Ionicons name="chevron-forward" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
      </Pressable>

      {patient.questionarios && patient.questionarios.length > 0 ? (
        <View style={styles.questionnaireList}>
          {patient.questionarios.map((q) => (
            <View key={q.id} style={styles.questionnaireItem}>
              <Text style={styles.questionnaireItemText}>{q.titulo}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptyQuestionnairesText}>Nenhum questionário aplicado</Text>
      )}

      <Button
        title="Ver questionários"
        variant="secondary"
        iconName="clipboard-outline"
        onPress={onOpenQuestionnaires}
        style={styles.questionnairesButton}
      />
    </Card>
  );

  if (isWideLayout) {
    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.wideContainer}>
          <ScrollView style={styles.sideColumn} contentContainerStyle={styles.columnScrollContent}>
            {patientInfoBlock}
          </ScrollView>

          <View style={styles.centerColumn}>
            <FlatList
              data={anotacoesOrdenadas}
              keyExtractor={(item) => item.id}
              renderItem={renderNoteItem}
              ListHeaderComponent={notesEditorBlock}
              ListEmptyComponent={renderEmptyNotes}
              ItemSeparatorComponent={() => <View style={styles.noteSeparator} />}
              contentContainerStyle={styles.columnScrollContent}
              keyboardShouldPersistTaps="handled"
            />
          </View>

          <ScrollView style={styles.sideColumn} contentContainerStyle={styles.columnScrollContent}>
            {questionnairesBlock}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        data={anotacoesOrdenadas}
        keyExtractor={(item) => item.id}
        renderItem={renderNoteItem}
        ListHeaderComponent={
          <View>
            {patientInfoBlock}
            {notesEditorBlock}
          </View>
        }
        ListEmptyComponent={renderEmptyNotes}
        ListFooterComponent={<View style={styles.narrowFooter}>{questionnairesBlock}</View>}
        ItemSeparatorComponent={() => <View style={styles.noteSeparator} />}
        contentContainerStyle={styles.narrowContent}
        keyboardShouldPersistTaps="handled"
      />
    </KeyboardAvoidingView>
  );
}

ProntuarioSection.propTypes = {
  patient: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nome: PropTypes.string.isRequired,
    dataNascimento: PropTypes.string,
    telefone: PropTypes.string,
    tomaMedicacao: PropTypes.bool,
    detalhesMedicacao: PropTypes.string,
    motivoConsulta: PropTypes.string,
    anotacoes: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        texto: PropTypes.string.isRequired,
        criadaEm: PropTypes.string.isRequired,
      }),
    ),
    questionarios: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        titulo: PropTypes.string.isRequired,
      }),
    ),
  }).isRequired,
  onOpenQuestionnaires: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  wideContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: SPACING.SM,
    gap: SPACING.SM,
  },
  sideColumn: {
    flex: 1,
  },
  centerColumn: {
    flex: 2,
  },
  columnScrollContent: {
    paddingVertical: SPACING.MD,
    paddingBottom: SPACING.XXL,
  },
  narrowContent: {
    padding: SPACING.MD,
    paddingBottom: SPACING.XXL,
  },
  narrowFooter: {
    marginTop: SPACING.MD,
  },
  panelCard: {
    marginBottom: SPACING.MD,
  },
  panelTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.SM,
  },
  panelTitleInline: {
    ...TYPOGRAPHY.TITLE_SM,
    color: COLORS.PRIMARY,
    flex: 1,
  },
  wideAvatarHeader: {
    alignItems: 'center',
    paddingBottom: SPACING.MD,
    borderBottomWidth: SIZES.BORDER_THIN,
    borderBottomColor: COLORS.BACKGROUND,
  },
  summaryName: {
    ...TYPOGRAPHY.SUBTITLE,
    textAlign: 'center',
    marginTop: SPACING.SM,
  },
  summaryAge: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.XXS,
  },
  badgeSpacer: {
    marginTop: SPACING.XS,
  },
  collapsibleHeader: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
  },
  collapsibleTitleBox: {
    flex: 1,
    marginHorizontal: SPACING.SM,
  },
  collapsibleName: {
    ...TYPOGRAPHY.SUBTITLE,
  },
  collapsibleSubtitle: {
    ...TYPOGRAPHY.CAPTION,
  },
  summaryDetails: {
    marginTop: SPACING.SM,
    paddingTop: SPACING.SM,
    borderTopWidth: SIZES.BORDER_THIN,
    borderTopColor: COLORS.BACKGROUND,
  },
  summaryItem: {
    marginBottom: SPACING.SM,
  },
  summaryLabel: {
    ...TYPOGRAPHY.CAPTION,
    marginBottom: SPACING.XXS,
  },
  summaryValue: {
    ...TYPOGRAPHY.BODY_SM,
  },
  editorSection: {
    marginBottom: SPACING.SM,
  },
  notesInput: {
    ...TYPOGRAPHY.BODY,
    minHeight: SIZES.NOTES_INPUT_MIN_HEIGHT,
    backgroundColor: COLORS.SUPPORT,
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    borderRadius: BORDER_RADIUS.MD,
    padding: SPACING.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  saveNoteButton: {
    marginTop: SPACING.SM,
  },
  notesCounter: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'right',
    marginTop: SPACING.XXS,
  },
  historyTitle: {
    ...TYPOGRAPHY.SUBTITLE,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  noteCard: {
    padding: SPACING.MD,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  noteDate: {
    ...TYPOGRAPHY.CAPTION,
    marginLeft: SPACING.XXS,
  },
  noteBody: {
    ...TYPOGRAPHY.BODY,
  },
  noteSeparator: {
    height: SPACING.SM,
  },
  emptyNotesCard: {
    backgroundColor: COLORS.SURFACE,
  },
  emptyNotesText: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  questionnaireHeader: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: BORDER_RADIUS.SM,
  },
  questionnaireHeaderPressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  questionnaireList: {
    marginVertical: SPACING.SM,
    gap: SPACING.XS,
  },
  questionnaireItem: {
    backgroundColor: COLORS.SUPPORT,
    padding: SPACING.SM,
    borderRadius: BORDER_RADIUS.SM,
  },
  questionnaireItemText: {
    ...TYPOGRAPHY.BODY_SM,
  },
  emptyQuestionnairesText: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginVertical: SPACING.SM,
  },
  questionnairesButton: {
    marginTop: SPACING.XS,
  },
});

export default React.memo(ProntuarioSection);
