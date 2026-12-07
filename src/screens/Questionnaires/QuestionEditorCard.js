import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input, RadioGroup } from '../../components';
import {
  ehPerguntaDeEscolha,
  LIMITES_QUESTIONARIO,
  TIPO_PERGUNTA,
  TIPO_PERGUNTA_OPTIONS,
} from '../../constants/questionarios';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

function IconAction({ name, label, onPress, disabled = false, danger = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.iconAction,
        pressed && !disabled && styles.iconActionPressed,
        disabled && styles.iconActionDisabled,
      ]}
    >
      <Ionicons name={name} size={SIZES.ICON_MD} color={danger ? COLORS.ERROR : COLORS.PRIMARY} />
    </Pressable>
  );
}

IconAction.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  danger: PropTypes.bool,
};

/**
 * Editor de uma pergunta: enunciado, tipo de resposta, alternativas e obrigatoriedade.
 * É um componente controlado; todas as mudanças sobem pelos callbacks, que recebem a chave
 * da pergunta (e da alternativa) para que o pai possa mantê-los estáveis.
 */
function QuestionEditorCard({
  pergunta,
  numero,
  total,
  podeDuplicar,
  erros = {},
  onChange,
  onRemove,
  onMove,
  onDuplicate,
  onAddOption,
  onChangeOption,
  onRemoveOption,
}) {
  const ehEscolha = ehPerguntaDeEscolha(pergunta.tipo);
  const multiple = pergunta.tipo === TIPO_PERGUNTA.CAIXAS_SELECAO;
  const podeRemoverAlternativa = pergunta.opcoes.length > LIMITES_QUESTIONARIO.MINIMO_ALTERNATIVAS;
  const podeAdicionarAlternativa =
    pergunta.opcoes.length < LIMITES_QUESTIONARIO.MAXIMO_ALTERNATIVAS;

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.number}>Pergunta {numero}</Text>
        <View style={styles.actions}>
          <IconAction
            name="arrow-up-outline"
            label={`Mover pergunta ${numero} para cima`}
            onPress={() => onMove(pergunta.key, -1)}
            disabled={numero === 1}
          />
          <IconAction
            name="arrow-down-outline"
            label={`Mover pergunta ${numero} para baixo`}
            onPress={() => onMove(pergunta.key, 1)}
            disabled={numero === total}
          />
          <IconAction
            name="copy-outline"
            label={`Duplicar pergunta ${numero}`}
            onPress={() => onDuplicate(pergunta.key)}
            disabled={!podeDuplicar}
          />
          <IconAction
            name="trash-outline"
            label={`Excluir pergunta ${numero}`}
            onPress={() => onRemove(pergunta.key)}
            disabled={total === 1}
            danger
          />
        </View>
      </View>

      <Input
        label="Pergunta"
        required
        multiline
        value={pergunta.enunciado}
        onChangeText={(texto) => onChange(pergunta.key, { enunciado: texto })}
        placeholder="Ex.: Como você tem dormido nas últimas semanas?"
        maxLength={LIMITES_QUESTIONARIO.ENUNCIADO}
        error={erros.enunciado || ''}
        inputStyle={styles.enunciadoInput}
      />

      <RadioGroup
        label="Tipo de resposta"
        options={TIPO_PERGUNTA_OPTIONS}
        value={pergunta.tipo}
        onChange={(tipo) => onChange(pergunta.key, { tipo })}
      />

      {ehEscolha ? (
        <View style={styles.optionsBlock}>
          <Text style={styles.optionsTitle}>Alternativas</Text>

          {pergunta.opcoes.map((opcao, indice) => (
            <View key={opcao.key} style={styles.optionRow}>
              <View
                style={[
                  styles.indicator,
                  multiple ? styles.indicatorSquare : styles.indicatorRound,
                ]}
              />
              <Input
                value={opcao.texto}
                onChangeText={(texto) => onChangeOption(pergunta.key, opcao.key, texto)}
                placeholder={`Alternativa ${indice + 1}`}
                maxLength={LIMITES_QUESTIONARIO.ALTERNATIVA}
                accessibilityLabel={`Alternativa ${indice + 1} da pergunta ${numero}`}
                containerStyle={styles.optionInput}
              />
              <IconAction
                name="close-outline"
                label={`Remover alternativa ${indice + 1} da pergunta ${numero}`}
                onPress={() => onRemoveOption(pergunta.key, opcao.key)}
                disabled={!podeRemoverAlternativa}
              />
            </View>
          ))}

          {erros.opcoes ? (
            <Text style={styles.errorText} accessibilityLiveRegion="polite">
              {erros.opcoes}
            </Text>
          ) : null}

          <Button
            title="Adicionar alternativa"
            variant="ghost"
            iconName="add-outline"
            onPress={() => onAddOption(pergunta.key)}
            disabled={!podeAdicionarAlternativa}
            style={styles.addOptionButton}
          />
        </View>
      ) : (
        <View style={styles.textPreview}>
          <Text style={styles.textPreviewLabel}>
            O paciente responderá em uma caixa de texto livre.
          </Text>
        </View>
      )}

      <View style={styles.requiredRow}>
        <View style={styles.requiredTextBox}>
          <Text style={styles.requiredTitle}>Obrigatória</Text>
          <Text style={styles.requiredHint}>
            A aplicação só é salva com esta pergunta respondida.
          </Text>
        </View>
        <Switch
          value={pergunta.obrigatoria}
          onValueChange={(valor) => onChange(pergunta.key, { obrigatoria: valor })}
          trackColor={{ false: COLORS.SECONDARY, true: COLORS.PRIMARY }}
          thumbColor={COLORS.SURFACE}
          accessibilityLabel={`Pergunta ${numero} obrigatória`}
        />
      </View>
    </Card>
  );
}

QuestionEditorCard.propTypes = {
  pergunta: PropTypes.shape({
    key: PropTypes.string.isRequired,
    enunciado: PropTypes.string.isRequired,
    tipo: PropTypes.string.isRequired,
    obrigatoria: PropTypes.bool.isRequired,
    opcoes: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        texto: PropTypes.string.isRequired,
      }),
    ).isRequired,
  }).isRequired,
  numero: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  podeDuplicar: PropTypes.bool.isRequired,
  erros: PropTypes.shape({
    enunciado: PropTypes.string,
    opcoes: PropTypes.string,
  }),
  onChange: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onMove: PropTypes.func.isRequired,
  onDuplicate: PropTypes.func.isRequired,
  onAddOption: PropTypes.func.isRequired,
  onChangeOption: PropTypes.func.isRequired,
  onRemoveOption: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  card: {
    padding: SPACING.MD,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.SM,
  },
  number: {
    ...TYPOGRAPHY.SUBTITLE,
    color: COLORS.PRIMARY,
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
  },
  iconAction: {
    width: SIZES.MIN_TOUCH_SIZE - SPACING.XS,
    height: SIZES.MIN_TOUCH_SIZE - SPACING.XS,
    borderRadius: BORDER_RADIUS.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionPressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  iconActionDisabled: {
    opacity: 0.3,
  },
  enunciadoInput: {
    minHeight: SIZES.INPUT_HEIGHT + SPACING.MD,
  },
  optionsBlock: {
    marginBottom: SPACING.SM,
  },
  optionsTitle: {
    ...TYPOGRAPHY.LABEL,
    marginBottom: SPACING.XS,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  indicator: {
    width: SIZES.ICON_SM,
    height: SIZES.ICON_SM,
    borderWidth: SIZES.BORDER_MEDIUM,
    borderColor: COLORS.SECONDARY,
    marginRight: SPACING.XS,
  },
  indicatorRound: {
    borderRadius: BORDER_RADIUS.PILL,
  },
  indicatorSquare: {
    borderRadius: SPACING.XXS,
  },
  optionInput: {
    flex: 1,
    marginBottom: 0,
  },
  addOptionButton: {
    alignSelf: 'flex-start',
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    marginBottom: SPACING.XS,
  },
  textPreview: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: BORDER_RADIUS.MD,
    padding: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  textPreviewLabel: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
  },
  requiredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: SIZES.BORDER_THIN,
    borderTopColor: COLORS.BACKGROUND,
    paddingTop: SPACING.SM,
  },
  requiredTextBox: {
    flex: 1,
    marginRight: SPACING.SM,
  },
  requiredTitle: {
    ...TYPOGRAPHY.LABEL,
  },
  requiredHint: {
    ...TYPOGRAPHY.CAPTION,
  },
});

export default React.memo(QuestionEditorCard);
