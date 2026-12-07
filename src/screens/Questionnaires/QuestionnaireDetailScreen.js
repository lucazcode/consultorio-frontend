import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, EmptyState, Header, QuestionField } from '../../components';
import { useQuestionnaires } from '../../context/QuestionnairesContext';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { avisar, confirmar } from '../../utils/dialogo';
import { formatDateTimeBR } from '../../utils/formatadores';

export default function QuestionnaireDetailScreen({ navigation, route }) {
  const questionarioId = route?.params?.questionarioId;
  const { buscarModelo, excluirModelo } = useQuestionnaires();

  const [modelo, setModelo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        const dados = await buscarModelo(questionarioId);
        if (ativo) {
          setModelo(dados);
          setErro(null);
        }
      } catch (error) {
        if (ativo) {
          setErro(error);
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

  const handleDelete = useCallback(() => {
    if (!modelo) {
      return;
    }

    confirmar({
      titulo: 'Excluir questionário?',
      mensagem: `"${modelo.titulo}" será removido da sua lista. Os questionários já aplicados a pacientes continuam salvos com as respostas.`,
      textoConfirmar: 'Excluir',
      onConfirmar: async () => {
        setExcluindo(true);
        try {
          await excluirModelo(modelo.id);
          navigation.goBack();
        } catch (error) {
          setExcluindo(false);
          avisar(
            'Não foi possível excluir',
            error?.message || 'Ocorreu um erro ao excluir o questionário. Tente novamente.',
          );
        }
      },
    });
  }, [excluirModelo, modelo, navigation]);

  const renderBody = () => {
    if (carregando) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (erro || !modelo) {
      const naoEncontrado = erro?.status === 404;

      return (
        <View style={styles.centered}>
          <EmptyState
            iconName={naoEncontrado ? 'alert-circle-outline' : 'cloud-offline-outline'}
            title={
              naoEncontrado ? 'Questionário não encontrado' : 'Falha ao carregar o questionário'
            }
            description={
              naoEncontrado
                ? 'Ele pode ter sido excluído.'
                : erro?.message || 'Verifique sua conexão e tente novamente.'
            }
            actionLabel={naoEncontrado ? 'Voltar' : 'Tentar novamente'}
            onAction={naoEncontrado ? () => navigation.goBack() : tentarNovamente}
          />
        </View>
      );
    }

    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.headerCard}>
          <Text style={styles.title}>{modelo.titulo}</Text>
          {modelo.descricao ? <Text style={styles.description}>{modelo.descricao}</Text> : null}
          <Text style={styles.meta}>
            {modelo.perguntas.length} {modelo.perguntas.length === 1 ? 'pergunta' : 'perguntas'} ·
            criado em {formatDateTimeBR(modelo.criadoEm)}
          </Text>
        </Card>

        <Text style={styles.previewTitle}>Pré-visualização</Text>

        {modelo.perguntas.map((pergunta, indice) => (
          <QuestionField key={pergunta.id} pergunta={pergunta} numero={indice + 1} readOnly />
        ))}

        <Button
          title="Excluir questionário"
          variant="danger"
          iconName="trash-outline"
          onPress={handleDelete}
          loading={excluindo}
          style={styles.deleteButton}
        />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Questionário" onBack={() => navigation.goBack()} />
      {renderBody()}
    </SafeAreaView>
  );
}

QuestionnaireDetailScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
  }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({
      questionarioId: PropTypes.string,
    }),
  }).isRequired,
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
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
  meta: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.SM,
  },
  previewTitle: {
    ...TYPOGRAPHY.SUBTITLE,
    color: COLORS.PRIMARY,
  },
  deleteButton: {
    marginTop: SPACING.XS,
  },
});
