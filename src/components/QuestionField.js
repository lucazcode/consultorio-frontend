import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { LIMITES_QUESTIONARIO, TIPO_PERGUNTA } from '../constants/questionarios';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../theme';
import Card from './Card';
import Input from './Input';

const DICAS = {
  [TIPO_PERGUNTA.MULTIPLA_ESCOLHA]: 'Escolha uma alternativa',
  [TIPO_PERGUNTA.CAIXAS_SELECAO]: 'Marque uma ou mais alternativas',
};

function OptionRow({ label, selected, multiple, readOnly, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={readOnly}
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected, disabled: readOnly }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.option,
        selected && styles.optionSelected,
        pressed && !readOnly && styles.optionPressed,
      ]}
    >
      <View
        style={[
          styles.indicator,
          multiple ? styles.indicatorSquare : styles.indicatorRound,
          selected && styles.indicatorSelected,
          selected && multiple && styles.indicatorChecked,
        ]}
      >
        {selected && multiple ? (
          <Ionicons name="checkmark" size={SIZES.ICON_SM - 4} color={COLORS.SURFACE} />
        ) : null}
        {selected && !multiple ? <View style={styles.innerDot} /> : null}
      </View>
      <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

OptionRow.propTypes = {
  label: PropTypes.string.isRequired,
  selected: PropTypes.bool.isRequired,
  multiple: PropTypes.bool.isRequired,
  readOnly: PropTypes.bool.isRequired,
  onPress: PropTypes.func.isRequired,
};

/**
 * Pergunta no estilo de um formulário: caixa de texto, múltipla escolha (uma
 * alternativa) ou caixas de seleção (várias).
 *
 * Em `readOnly` serve tanto para pré-visualizar um modelo quanto para exibir as
 * respostas de um questionário já aplicado.
 */
function QuestionField({
  pergunta,
  numero = null,
  texto = '',
  selecionadas = [],
  onChangeTexto = null,
  onToggleOpcao = null,
  readOnly = false,
  mostrarSemResposta = false,
  error = '',
  style = null,
}) {
  const ehTexto = pergunta.tipo === TIPO_PERGUNTA.TEXTO;
  const multiple = pergunta.tipo === TIPO_PERGUNTA.CAIXAS_SELECAO;
  const respondida = ehTexto ? texto.trim().length > 0 : selecionadas.length > 0;
  const titulo = numero ? `${numero}. ${pergunta.enunciado}` : pergunta.enunciado;

  return (
    <Card style={[styles.card, Boolean(error) && styles.cardError, style]}>
      <Text style={styles.enunciado}>
        {titulo}
        {pergunta.obrigatoria ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>

      {!readOnly && DICAS[pergunta.tipo] ? (
        <Text style={styles.hint}>{DICAS[pergunta.tipo]}</Text>
      ) : null}

      <View style={styles.answerArea}>
        {ehTexto && readOnly ? (
          <View style={styles.textAnswer}>
            <Text style={[styles.textAnswerText, !texto && styles.noAnswerText]}>
              {texto || (mostrarSemResposta ? 'Sem resposta' : 'Caixa de resposta em texto')}
            </Text>
          </View>
        ) : null}

        {ehTexto && !readOnly ? (
          <Input
            value={texto}
            onChangeText={(valor) => onChangeTexto?.(pergunta.id, valor)}
            placeholder="Sua resposta"
            multiline
            maxLength={LIMITES_QUESTIONARIO.RESPOSTA_TEXTO}
            accessibilityLabel={`Resposta: ${pergunta.enunciado}`}
            containerStyle={styles.noMargin}
          />
        ) : null}

        {!ehTexto ? (
          <View style={styles.options}>
            {(pergunta.opcoes || []).map((opcao) => (
              <OptionRow
                key={opcao}
                label={opcao}
                selected={selecionadas.includes(opcao)}
                multiple={multiple}
                readOnly={readOnly}
                onPress={() => onToggleOpcao?.(pergunta.id, opcao)}
              />
            ))}
            {readOnly && mostrarSemResposta && !respondida ? (
              <Text style={styles.noAnswerText}>Sem resposta</Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </Card>
  );
}

QuestionField.propTypes = {
  pergunta: PropTypes.shape({
    id: PropTypes.string.isRequired,
    enunciado: PropTypes.string.isRequired,
    tipo: PropTypes.string.isRequired,
    obrigatoria: PropTypes.bool,
    opcoes: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  numero: PropTypes.number,
  texto: PropTypes.string,
  selecionadas: PropTypes.arrayOf(PropTypes.string),
  onChangeTexto: PropTypes.func,
  onToggleOpcao: PropTypes.func,
  readOnly: PropTypes.bool,
  mostrarSemResposta: PropTypes.bool,
  error: PropTypes.string,
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};

const styles = StyleSheet.create({
  card: {
    padding: SPACING.MD,
  },
  cardError: {
    borderColor: COLORS.ERROR,
    borderWidth: SIZES.BORDER_MEDIUM,
  },
  enunciado: {
    ...TYPOGRAPHY.SUBTITLE,
  },
  requiredMark: {
    color: COLORS.ERROR,
  },
  hint: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.XXS,
  },
  answerArea: {
    marginTop: SPACING.SM,
  },
  noMargin: {
    marginBottom: 0,
  },
  textAnswer: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: BORDER_RADIUS.MD,
    padding: SPACING.SM,
  },
  textAnswerText: {
    ...TYPOGRAPHY.BODY_SM,
  },
  noAnswerText: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    fontStyle: 'italic',
  },
  options: {
    gap: SPACING.XS,
  },
  option: {
    minHeight: SIZES.MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: SIZES.BORDER_THIN,
    borderColor: COLORS.SECONDARY,
    borderRadius: BORDER_RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    backgroundColor: COLORS.SURFACE,
  },
  optionSelected: {
    backgroundColor: COLORS.SUPPORT,
    borderColor: COLORS.PRIMARY,
  },
  optionPressed: {
    backgroundColor: COLORS.BACKGROUND,
  },
  indicator: {
    width: SIZES.ICON_SM + 2,
    height: SIZES.ICON_SM + 2,
    borderWidth: SIZES.BORDER_MEDIUM,
    borderColor: COLORS.SECONDARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.SM,
  },
  indicatorRound: {
    borderRadius: BORDER_RADIUS.PILL,
  },
  indicatorSquare: {
    borderRadius: SPACING.XXS,
  },
  indicatorSelected: {
    borderColor: COLORS.PRIMARY,
  },
  indicatorChecked: {
    backgroundColor: COLORS.PRIMARY,
  },
  innerDot: {
    width: SPACING.XS + 2,
    height: SPACING.XS + 2,
    borderRadius: BORDER_RADIUS.PILL,
    backgroundColor: COLORS.PRIMARY,
  },
  optionLabel: {
    ...TYPOGRAPHY.BODY_SM,
    flex: 1,
  },
  optionLabelSelected: {
    fontWeight: '600',
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    marginTop: SPACING.XS,
  },
});

export default React.memo(QuestionField);
