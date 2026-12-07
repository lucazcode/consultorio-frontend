import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, EmptyState, Header, QuestionField } from '../../components';
import { usePatients } from '../../context/PatientsContext';
import { useQuestionnaires } from '../../context/QuestionnairesContext';
import { ROUTES } from '../../navigation/routes';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { avisar } from '../../utils/dialogo';
import {
  alternarOpcao,
  criarRespostasIniciais,
  montarPayloadAplicacao,
  validarRespostas,
} from '../../utils/questionarios';

export default function FillQuestionnaireScreen({ navigation, route }) {
  const patientId = route?.params?.patientId;
  const patientName = route?.params?.patientName || '';
  const questionarioId = route?.params?.questionarioId;

  const { buscarModelo } = useQuestionnaires();
  const { aplicarQuestionario } = usePatients();

  const [modelo, setModelo] = useState(null);
  const [respostas, setRespostas] = useState({});
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const [salvando, setSalvando] = useState(false);

  const scrollRef = useRef(null);
  const posicoes = useRef({});

  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        const dados = await buscarModelo(questionarioId);
        if (ativo) {
          setModelo(dados);
          setRespostas(criarRespostasIniciais(dados));
          setErroCarga(null);
        }
      } catch (error) {
        if (ativo) {
          setErroCarga(error);
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    })();

    return () => {
      ativo = false;
    };
  }, [buscarModelo, questionarioId, tentativa]);

  const tentarNovamente = useCallback(() => {
    setCarregando(true);
    setTentativa((valor) => valor + 1);
  }, []);

  const limparErro = useCallback((perguntaId) => {
    setErros((atual) => {
      if (!atual[perguntaId]) {
        return atual;
      }
      const { [perguntaId]: _removido, ...resto } = atual;
      return resto;
    });
  }, []);

  const handleChangeTexto = useCallback(
    (perguntaId, texto) => {
      setRespostas((atual) => ({
        ...atual,
        [perguntaId]: { ...atual[perguntaId], texto },
      }));
      limparErro(perguntaId);
    },
    [limparErro],
  );

  const handleToggleOpcao = useCallback(
    (perguntaId, opcao) => {
      const pergunta = modelo?.perguntas.find((item) => item.id === perguntaId);
      if (!pergunta) {
        return;
      }

      setRespostas((atual) => ({
        ...atual,
        [perguntaId]: {
          ...atual[perguntaId],
          selecionadas: alternarOpcao(atual[perguntaId]?.selecionadas || [], pergunta.tipo, opcao),
        },
      }));
      limparErro(perguntaId);
    },
    [limparErro, modelo],
  );

  const handleSave = useCallback(async () => {
    if (!modelo || !patientId) {
      return;
    }

    const errosEncontrados = validarRespostas(modelo, respostas);
    setErros(errosEncontrados);

    if (Object.keys(errosEncontrados).length > 0) {
      const primeira = modelo.perguntas.find((pergunta) => errosEncontrados[pergunta.id]);
      const y = primeira ? posicoes.current[primeira.id] : undefined;
      if (y !== undefined) {
        scrollRef.current?.scrollTo({ y: Math.max(0, y - SPACING.MD), animated: true });
      }
      return;
    }

    setSalvando(true);
    try {
      await aplicarQuestionario(patientId, montarPayloadAplicacao(modelo, respostas));
      navigation.popTo(ROUTES.QUESTIONNAIRES, { patientId, patientName });
    } catch (error) {
      avisar(
        'Não foi possível salvar',
        error?.message || 'Ocorreu um erro ao aplicar o questionário. Tente novamente.',
      );
    } finally {
      setSalvando(false);
    }
  }, [aplicarQuestionario, modelo, navigation, patientId, patientName, respostas]);

  const renderBody = () => {
    if (!patientId || !questionarioId) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="alert-circle-outline"
            title="Questionário não informado"
            description="Volte e escolha o questionário que será aplicado."
            actionLabel="Voltar"
            onAction={() => navigation.goBack()}
          />
        </View>
      );
    }

    if (carregando) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (erroCarga || !modelo) {
      const naoEncontrado = erroCarga?.status === 404;

      return (
        <View style={styles.centered}>
          <EmptyState
            iconName={naoEncontrado ? 'alert-circle-outline' : 'cloud-offline-outline'}
            title={
              naoEncontrado ? 'Questionário não encontrado' : 'Falha ao carregar o questionário'
            }
            description={
              naoEncontrado
                ? 'Ele pode ter sido excluído. Escolha outro questionário.'
                : erroCarga?.message || 'Verifique sua conexão e tente novamente.'
            }
            actionLabel={naoEncontrado ? 'Voltar' : 'Tentar novamente'}
            onAction={naoEncontrado ? () => navigation.goBack() : tentarNovamente}
          />
        </View>
      );
    }

    const temObrigatorias = modelo.perguntas.some((pergunta) => pergunta.obrigatoria);
    const totalErros = Object.keys(erros).length;

    return (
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
            <Text style={styles.title}>{modelo.titulo}</Text>
            {modelo.descricao ? <Text style={styles.description}>{modelo.descricao}</Text> : null}
            {temObrigatorias ? (
              <Text style={styles.requiredNote}>
                <Text style={styles.requiredMark}>*</Text> Obrigatória
              </Text>
            ) : null}
          </Card>

          {modelo.perguntas.map((pergunta, indice) => (
            <View
              key={pergunta.id}
              onLayout={(evento) => {
                posicoes.current[pergunta.id] = evento.nativeEvent.layout.y;
              }}
            >
              <QuestionField
                pergunta={pergunta}
                numero={indice + 1}
                texto={respostas[pergunta.id]?.texto || ''}
                selecionadas={respostas[pergunta.id]?.selecionadas || []}
                onChangeTexto={handleChangeTexto}
                onToggleOpcao={handleToggleOpcao}
                error={erros[pergunta.id] || ''}
              />
            </View>
          ))}

          {totalErros > 0 ? (
            <Text style={styles.summaryError} accessibilityLiveRegion="polite">
              {totalErros === 1
                ? 'Responda a pergunta obrigatória destacada para continuar.'
                : `Responda as ${totalErros} perguntas obrigatórias destacadas para continuar.`}
            </Text>
          ) : null}

          <Button
            title="Salvar questionário aplicado"
            variant="primary"
            iconName="checkmark-outline"
            onPress={handleSave}
            loading={salvando}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Aplicar questionário"
        subtitle={patientName}
        onBack={() => navigation.goBack()}
      />
      {renderBody()}
    </SafeAreaView>
  );
}

FillQuestionnaireScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
    popTo: PropTypes.func.isRequired,
  }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({
      patientId: PropTypes.string,
      patientName: PropTypes.string,
      questionarioId: PropTypes.string,
    }),
  }),
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.MD,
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
  title: {
    ...TYPOGRAPHY.TITLE_MD,
    color: COLORS.PRIMARY,
  },
  description: {
    ...TYPOGRAPHY.BODY,
    marginTop: SPACING.XS,
  },
  requiredNote: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.SM,
  },
  requiredMark: {
    color: COLORS.ERROR,
  },
  summaryError: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.ERROR,
    textAlign: 'center',
  },
});
