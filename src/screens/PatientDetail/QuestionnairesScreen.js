import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, Header, QuestionField } from '../../components';
import { usePatients } from '../../context/PatientsContext';
import { ROUTES } from '../../navigation/routes';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { avisar, confirmar } from '../../utils/dialogo';
import { formatDateTimeBR } from '../../utils/formatadores';

export default function QuestionnairesScreen({ navigation, route }) {
  const patientId = route?.params?.patientId;
  const patientName = route?.params?.patientName || '';
  const { listarQuestionarios, excluirQuestionarioAplicado } = usePatients();

  const [questionarios, setQuestionarios] = useState([]);
  const [carregando, setCarregando] = useState(Boolean(patientId));
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [expandidos, setExpandidos] = useState({});
  const [excluindoId, setExcluindoId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      if (!patientId) {
        return undefined;
      }

      let ativo = true;

      (async () => {
        try {
          const lista = await listarQuestionarios(patientId);
          if (ativo) {
            setQuestionarios(lista);
            setErro('');
          }
        } catch (error) {
          if (ativo) {
            setErro(error?.message || 'Não foi possível carregar os questionários.');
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
      // `tentativa` só existe para forçar uma nova busca ao tocar em "Tentar novamente".
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listarQuestionarios, patientId, tentativa]),
  );

  const tentarNovamente = useCallback(() => {
    setCarregando(true);
    setTentativa((valor) => valor + 1);
  }, []);

  const handleApply = useCallback(() => {
    navigation.navigate(ROUTES.SELECT_QUESTIONNAIRE, { patientId, patientName });
  }, [navigation, patientId, patientName]);

  const handleToggle = useCallback((id) => {
    setExpandidos((atual) => ({ ...atual, [id]: !atual[id] }));
  }, []);

  const handleDelete = useCallback(
    (item) => {
      confirmar({
        titulo: 'Excluir questionário aplicado?',
        mensagem: `"${item.titulo}", aplicado em ${formatDateTimeBR(item.aplicadoEm)}, e todas as respostas ${
          patientName ? `de ${patientName} ` : ''
        }serão apagados definitivamente. Esta ação não pode ser desfeita.`,
        textoConfirmar: 'Excluir definitivamente',
        onConfirmar: async () => {
          setExcluindoId(item.id);
          try {
            await excluirQuestionarioAplicado(patientId, item.id);
            setQuestionarios((atual) => atual.filter((q) => q.id !== item.id));
          } catch (error) {
            avisar(
              'Não foi possível excluir',
              error?.message || 'Ocorreu um erro ao excluir o questionário. Tente novamente.',
            );
          } finally {
            setExcluindoId(null);
          }
        },
      });
    },
    [excluirQuestionarioAplicado, patientId, patientName],
  );

  const renderItem = useCallback(
    ({ item }) => {
      const aberto = Boolean(expandidos[item.id]);
      const respostas = Array.isArray(item.respostas) ? item.respostas : [];

      return (
        <Card style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Pressable
              onPress={() => handleToggle(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${aberto ? 'Ocultar' : 'Ver'} respostas de ${item.titulo}`}
              accessibilityState={{ expanded: aberto }}
              style={({ pressed }) => [styles.itemMain, pressed && styles.itemMainPressed]}
            >
              <View style={styles.itemTexts}>
                <Text style={styles.itemTitle} numberOfLines={aberto ? undefined : 2}>
                  {item.titulo}
                </Text>
                <Text style={styles.itemDate}>Aplicado em {formatDateTimeBR(item.aplicadoEm)}</Text>
                <Text style={styles.itemMeta}>
                  {respostas.length} {respostas.length === 1 ? 'pergunta' : 'perguntas'}
                </Text>
              </View>
              <Ionicons
                name={aberto ? 'chevron-up' : 'chevron-down'}
                size={SIZES.ICON_MD}
                color={COLORS.PRIMARY}
              />
            </Pressable>

            <Pressable
              onPress={() => handleDelete(item)}
              disabled={excluindoId === item.id}
              accessibilityRole="button"
              accessibilityLabel={`Excluir questionário aplicado ${item.titulo}`}
              style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
            >
              {excluindoId === item.id ? (
                <ActivityIndicator size="small" color={COLORS.ERROR} />
              ) : (
                <Ionicons name="trash-outline" size={SIZES.ICON_MD} color={COLORS.ERROR} />
              )}
            </Pressable>
          </View>

          {aberto ? (
            <View style={styles.answers}>
              {item.descricao ? <Text style={styles.itemDescription}>{item.descricao}</Text> : null}
              {respostas.map((resposta) => (
                <QuestionField
                  key={`${item.id}-${resposta.ordem}`}
                  pergunta={{
                    id: `${item.id}-${resposta.ordem}`,
                    enunciado: resposta.enunciado,
                    tipo: resposta.tipo,
                    obrigatoria: resposta.obrigatoria,
                    opcoes: resposta.opcoes || [],
                  }}
                  numero={resposta.ordem + 1}
                  texto={resposta.texto || ''}
                  selecionadas={resposta.opcoesSelecionadas || []}
                  readOnly
                  mostrarSemResposta
                  style={styles.nestedQuestion}
                />
              ))}
            </View>
          ) : null}
        </Card>
      );
    },
    [excluindoId, expandidos, handleDelete, handleToggle],
  );

  const renderContent = () => {
    if (!patientId) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="alert-circle-outline"
            title="Paciente não informado"
            description="Volte para a ficha do paciente e abra os questionários novamente."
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

    if (erro) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="cloud-offline-outline"
            title="Falha ao carregar os questionários"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={tentarNovamente}
          />
        </View>
      );
    }

    if (questionarios.length === 0) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="document-text-outline"
            title="Nenhum questionário aplicado"
            description="Aplique um dos questionários que você criou para registrar as respostas deste paciente."
            actionLabel="Aplicar questionário"
            onAction={handleApply}
          />
        </View>
      );
    }

    return (
      <FlatList
        data={questionarios}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        extraData={{ expandidos, excluindoId }}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <Button
            title="Aplicar questionário"
            variant="secondary"
            iconName="add-outline"
            onPress={handleApply}
            style={styles.applyButton}
          />
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Questionários" subtitle={patientName} onBack={() => navigation.goBack()} />
      {renderContent()}
    </SafeAreaView>
  );
}

QuestionnairesScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
    navigate: PropTypes.func.isRequired,
  }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({
      patientId: PropTypes.string,
      patientName: PropTypes.string,
    }),
  }),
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
  listContent: {
    padding: SPACING.MD,
    paddingBottom: SPACING.XXL,
  },
  applyButton: {
    marginBottom: SPACING.MD,
  },
  itemCard: {
    padding: SPACING.XS,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.SM,
    borderRadius: BORDER_RADIUS.MD,
  },
  itemMainPressed: {
    backgroundColor: COLORS.SUPPORT,
  },
  itemTexts: {
    flex: 1,
    marginRight: SPACING.XS,
  },
  itemTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    color: COLORS.PRIMARY,
  },
  itemDate: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.XXS,
  },
  itemMeta: {
    ...TYPOGRAPHY.CAPTION,
  },
  itemDescription: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
  },
  deleteButton: {
    width: SIZES.MIN_TOUCH_SIZE,
    height: SIZES.MIN_TOUCH_SIZE,
    borderRadius: BORDER_RADIUS.PILL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonPressed: {
    backgroundColor: COLORS.BACKGROUND,
  },
  answers: {
    gap: SPACING.SM,
    padding: SPACING.SM,
    paddingTop: SPACING.XS,
    borderTopWidth: SIZES.BORDER_THIN,
    borderTopColor: COLORS.BACKGROUND,
  },
  nestedQuestion: {
    borderColor: COLORS.BACKGROUND,
    shadowOpacity: 0,
    elevation: 0,
  },
  separator: {
    height: SPACING.SM,
  },
});
