import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Header, Input } from '../../components';
import { LIMITES_QUESTIONARIO, TIPO_PERGUNTA } from '../../constants/questionarios';
import { useQuestionnaires } from '../../context/QuestionnairesContext';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { avisar, confirmar } from '../../utils/dialogo';
import {
  criarAlternativaVazia,
  criarPerguntaVazia,
  duplicarPergunta,
  formularioTemConteudo,
  montarPayloadQuestionario,
  validarQuestionario,
} from '../../utils/questionarios';
import QuestionEditorCard from './QuestionEditorCard';

const SEM_ERROS = { titulo: '', descricao: '', geral: '', perguntas: {} };

export default function QuestionnaireBuilderScreen({ navigation }) {
  const { criarModelo } = useQuestionnaires();

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [perguntas, setPerguntas] = useState(() => [criarPerguntaVazia(TIPO_PERGUNTA.TEXTO)]);
  const [erros, setErros] = useState(SEM_ERROS);
  const [salvando, setSalvando] = useState(false);

  const perguntasRef = useRef(perguntas);

  useEffect(() => {
    perguntasRef.current = perguntas;
  }, [perguntas]);

  const scrollRef = useRef(null);
  const posicoes = useRef({});
  const perguntaEmFoco = useRef(null);

  const limparErroPergunta = useCallback((key, campo) => {
    setErros((atual) => {
      const doItem = atual.perguntas[key];
      if (!doItem || !doItem[campo]) {
        return atual;
      }

      const { [campo]: _removido, ...resto } = doItem;
      const perguntasComErro = { ...atual.perguntas };
      if (Object.keys(resto).length > 0) {
        perguntasComErro[key] = resto;
      } else {
        delete perguntasComErro[key];
      }
      return { ...atual, perguntas: perguntasComErro };
    });
  }, []);

  const handleChangePergunta = useCallback(
    (key, alteracoes) => {
      setPerguntas((atual) =>
        atual.map((pergunta) => (pergunta.key === key ? { ...pergunta, ...alteracoes } : pergunta)),
      );
      if ('enunciado' in alteracoes) {
        limparErroPergunta(key, 'enunciado');
      }
      if ('tipo' in alteracoes) {
        limparErroPergunta(key, 'opcoes');
      }
    },
    [limparErroPergunta],
  );

  const handleAddPergunta = useCallback(() => {
    if (perguntasRef.current.length >= LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS) {
      avisar(
        'Limite de perguntas',
        `Um questionário pode ter no máximo ${LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS} perguntas.`,
      );
      return;
    }

    const nova = criarPerguntaVazia(TIPO_PERGUNTA.TEXTO);
    perguntaEmFoco.current = nova.key;
    setPerguntas((atual) => [...atual, nova]);
    setErros((atual) => (atual.geral ? { ...atual, geral: '' } : atual));
  }, []);

  const handleRemovePergunta = useCallback((key) => {
    setPerguntas((atual) =>
      atual.length > 1 ? atual.filter((pergunta) => pergunta.key !== key) : atual,
    );
  }, []);

  const handleMovePergunta = useCallback((key, direcao) => {
    setPerguntas((atual) => {
      const origem = atual.findIndex((pergunta) => pergunta.key === key);
      const destino = origem + direcao;
      if (origem < 0 || destino < 0 || destino >= atual.length) {
        return atual;
      }

      const copia = [...atual];
      [copia[origem], copia[destino]] = [copia[destino], copia[origem]];
      return copia;
    });
  }, []);

  const handleDuplicatePergunta = useCallback((key) => {
    const atual = perguntasRef.current;
    const origem = atual.findIndex((pergunta) => pergunta.key === key);
    if (origem < 0 || atual.length >= LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS) {
      return;
    }

    const copia = duplicarPergunta(atual[origem]);
    perguntaEmFoco.current = copia.key;
    setPerguntas((lista) => {
      const posicao = lista.findIndex((pergunta) => pergunta.key === key);
      return [...lista.slice(0, posicao + 1), copia, ...lista.slice(posicao + 1)];
    });
  }, []);

  const handleAddOption = useCallback(
    (key) => {
      setPerguntas((atual) =>
        atual.map((pergunta) =>
          pergunta.key === key && pergunta.opcoes.length < LIMITES_QUESTIONARIO.MAXIMO_ALTERNATIVAS
            ? { ...pergunta, opcoes: [...pergunta.opcoes, criarAlternativaVazia()] }
            : pergunta,
        ),
      );
      limparErroPergunta(key, 'opcoes');
    },
    [limparErroPergunta],
  );

  const handleChangeOption = useCallback(
    (key, opcaoKey, texto) => {
      setPerguntas((atual) =>
        atual.map((pergunta) =>
          pergunta.key === key
            ? {
                ...pergunta,
                opcoes: pergunta.opcoes.map((opcao) =>
                  opcao.key === opcaoKey ? { ...opcao, texto } : opcao,
                ),
              }
            : pergunta,
        ),
      );
      limparErroPergunta(key, 'opcoes');
    },
    [limparErroPergunta],
  );

  const handleRemoveOption = useCallback(
    (key, opcaoKey) => {
      setPerguntas((atual) =>
        atual.map((pergunta) =>
          pergunta.key === key && pergunta.opcoes.length > LIMITES_QUESTIONARIO.MINIMO_ALTERNATIVAS
            ? { ...pergunta, opcoes: pergunta.opcoes.filter((opcao) => opcao.key !== opcaoKey) }
            : pergunta,
        ),
      );
      limparErroPergunta(key, 'opcoes');
    },
    [limparErroPergunta],
  );

  const handleLayoutPergunta = useCallback((key, y) => {
    posicoes.current[key] = y;
    if (perguntaEmFoco.current === key) {
      perguntaEmFoco.current = null;
      scrollRef.current?.scrollTo({ y: Math.max(0, y - SPACING.MD), animated: true });
    }
  }, []);

  const rolarParaPrimeiroErro = useCallback(
    (resultado) => {
      if (resultado.titulo || resultado.descricao) {
        scrollRef.current?.scrollTo({ y: 0, animated: true });
        return;
      }

      const primeira = perguntas.find((pergunta) => resultado.perguntas[pergunta.key]);
      if (primeira && posicoes.current[primeira.key] !== undefined) {
        scrollRef.current?.scrollTo({
          y: Math.max(0, posicoes.current[primeira.key] - SPACING.MD),
          animated: true,
        });
      }
    },
    [perguntas],
  );

  const handleSave = useCallback(async () => {
    const formulario = { titulo, descricao, perguntas };
    const resultado = validarQuestionario(formulario);

    if (!resultado.valido) {
      setErros(resultado);
      rolarParaPrimeiroErro(resultado);
      return;
    }

    setErros(SEM_ERROS);
    setSalvando(true);

    try {
      await criarModelo(montarPayloadQuestionario(formulario));
      navigation.goBack();
    } catch (error) {
      avisar(
        'Não foi possível salvar',
        error?.message || 'Ocorreu um erro ao criar o questionário. Tente novamente.',
      );
    } finally {
      setSalvando(false);
    }
  }, [criarModelo, descricao, navigation, perguntas, rolarParaPrimeiroErro, titulo]);

  const handleBack = useCallback(() => {
    if (!formularioTemConteudo({ titulo, descricao, perguntas })) {
      navigation.goBack();
      return;
    }

    confirmar({
      titulo: 'Descartar questionário?',
      mensagem: 'Tudo o que você preencheu até agora será perdido.',
      textoConfirmar: 'Descartar',
      textoCancelar: 'Continuar editando',
      onConfirmar: () => navigation.goBack(),
    });
  }, [descricao, navigation, perguntas, titulo]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Novo questionário" onBack={handleBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.headerCard}>
            <Input
              label="Título"
              required
              value={titulo}
              onChangeText={(texto) => {
                setTitulo(texto);
                setErros((atual) => (atual.titulo ? { ...atual, titulo: '' } : atual));
              }}
              placeholder="Ex.: Escala de ansiedade — aplicação inicial"
              maxLength={LIMITES_QUESTIONARIO.TITULO}
              error={erros.titulo}
            />
            <Input
              label="Descrição"
              multiline
              value={descricao}
              onChangeText={(texto) => {
                setDescricao(texto);
                setErros((atual) => (atual.descricao ? { ...atual, descricao: '' } : atual));
              }}
              placeholder="Orientações sobre o questionário (opcional)"
              maxLength={LIMITES_QUESTIONARIO.DESCRICAO}
              error={erros.descricao}
              containerStyle={styles.lastField}
            />
          </Card>

          {perguntas.map((pergunta, indice) => (
            <View
              key={pergunta.key}
              onLayout={(evento) => handleLayoutPergunta(pergunta.key, evento.nativeEvent.layout.y)}
            >
              <QuestionEditorCard
                pergunta={pergunta}
                numero={indice + 1}
                total={perguntas.length}
                podeDuplicar={perguntas.length < LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS}
                erros={erros.perguntas[pergunta.key]}
                onChange={handleChangePergunta}
                onRemove={handleRemovePergunta}
                onMove={handleMovePergunta}
                onDuplicate={handleDuplicatePergunta}
                onAddOption={handleAddOption}
                onChangeOption={handleChangeOption}
                onRemoveOption={handleRemoveOption}
              />
            </View>
          ))}

          <View style={styles.footer}>
            <Text style={styles.counter}>
              {perguntas.length}/{LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS}{' '}
              {perguntas.length === 1 ? 'pergunta' : 'perguntas'}
            </Text>

            {erros.geral ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {erros.geral}
              </Text>
            ) : null}

            <Button
              title="Adicionar pergunta"
              variant="outline"
              iconName="add-circle-outline"
              onPress={handleAddPergunta}
            />
            <Button
              title="Salvar questionário"
              variant="primary"
              iconName="checkmark-outline"
              onPress={handleSave}
              loading={salvando}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

QuestionnaireBuilderScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.MD,
    paddingBottom: SPACING.XXL,
    gap: SPACING.MD,
  },
  headerCard: {
    padding: SPACING.LG,
    borderTopWidth: SIZES.BORDER_ACCENT + SPACING.XXS,
    borderTopColor: COLORS.PRIMARY,
  },
  lastField: {
    marginBottom: 0,
  },
  footer: {
    gap: SPACING.SM,
  },
  counter: {
    ...TYPOGRAPHY.CAPTION,
    textAlign: 'center',
  },
  errorText: {
    ...TYPOGRAPHY.CAPTION,
    color: COLORS.ERROR,
    textAlign: 'center',
  },
});
