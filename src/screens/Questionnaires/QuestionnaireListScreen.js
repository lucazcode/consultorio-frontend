import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, EmptyState, Header } from '../../components';
import { useQuestionnaires } from '../../context/QuestionnairesContext';
import { ROUTES } from '../../navigation/routes';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { avisar, confirmar } from '../../utils/dialogo';
import { formatDateTimeBR } from '../../utils/formatadores';

export default function QuestionnaireListScreen({ navigation }) {
  const { modelos, carregando, erro, carregado, carregarModelos, excluirModelo } =
    useQuestionnaires();
  const [excluindoId, setExcluindoId] = useState(null);

  const handleCreate = useCallback(() => {
    navigation.navigate(ROUTES.QUESTIONNAIRE_BUILDER);
  }, [navigation]);

  const handleOpen = useCallback(
    (id) => {
      navigation.navigate(ROUTES.QUESTIONNAIRE_DETAIL, { questionarioId: id });
    },
    [navigation],
  );

  const handleDelete = useCallback(
    (modelo) => {
      confirmar({
        titulo: 'Excluir questionário?',
        mensagem: `"${modelo.titulo}" será removido da sua lista. Os questionários já aplicados a pacientes continuam salvos com as respostas.`,
        textoConfirmar: 'Excluir',
        onConfirmar: async () => {
          setExcluindoId(modelo.id);
          try {
            await excluirModelo(modelo.id);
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
    [excluirModelo],
  );

  const renderItem = useCallback(
    ({ item }) => (
      <Card style={styles.itemCard}>
        <Pressable
          onPress={() => handleOpen(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Abrir questionário ${item.titulo}`}
          style={({ pressed }) => [styles.itemMain, pressed && styles.itemMainPressed]}
        >
          <View style={styles.itemTexts}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {item.titulo}
            </Text>
            {item.descricao ? (
              <Text style={styles.itemDescription} numberOfLines={2}>
                {item.descricao}
              </Text>
            ) : null}
            <Text style={styles.itemMeta}>
              {item.totalPerguntas} {item.totalPerguntas === 1 ? 'pergunta' : 'perguntas'} · criado
              em {formatDateTimeBR(item.criadoEm)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
        </Pressable>

        <Pressable
          onPress={() => handleDelete(item)}
          disabled={excluindoId === item.id}
          accessibilityRole="button"
          accessibilityLabel={`Excluir questionário ${item.titulo}`}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
        >
          {excluindoId === item.id ? (
            <ActivityIndicator size="small" color={COLORS.ERROR} />
          ) : (
            <Ionicons name="trash-outline" size={SIZES.ICON_MD} color={COLORS.ERROR} />
          )}
        </Pressable>
      </Card>
    ),
    [excluindoId, handleDelete, handleOpen],
  );

  const renderEmpty = useCallback(
    () => (
      <EmptyState
        iconName="clipboard-outline"
        title="Nenhum questionário criado"
        description="Monte seu primeiro questionário com perguntas de texto, múltipla escolha ou caixas de seleção."
        actionLabel="Criar questionário"
        onAction={handleCreate}
      />
    ),
    [handleCreate],
  );

  const mostrarCarregando = carregando && !carregado;
  const mostrarErro = Boolean(erro) && modelos.length === 0 && !carregando;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Questionários"
        subtitle={`${modelos.length} ${modelos.length === 1 ? 'questionário' : 'questionários'}`}
        onBack={() => navigation.goBack()}
      />

      {mostrarCarregando ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      ) : mostrarErro ? (
        <View style={styles.centered}>
          <EmptyState
            iconName="cloud-offline-outline"
            title="Não foi possível carregar os questionários"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={carregarModelos}
          />
        </View>
      ) : (
        <FlatList
          data={modelos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          refreshing={carregando && carregado}
          onRefresh={carregarModelos}
        />
      )}

      {modelos.length > 0 ? (
        <Pressable
          onPress={handleCreate}
          accessibilityRole="button"
          accessibilityLabel="Criar novo questionário"
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        >
          <Ionicons name="add" size={SIZES.ICON_MD} color={COLORS.TEXT_PRIMARY} />
          <Text style={styles.fabText}>Novo questionário</Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

QuestionnaireListScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
    navigate: PropTypes.func.isRequired,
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
  listContent: {
    padding: SPACING.MD,
    paddingBottom: SIZES.LIST_BOTTOM_PADDING,
    flexGrow: 1,
  },
  separator: {
    height: SPACING.SM,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.XS,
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
  itemDescription: {
    ...TYPOGRAPHY.BODY_SM,
    marginTop: SPACING.XXS,
  },
  itemMeta: {
    ...TYPOGRAPHY.CAPTION,
    marginTop: SPACING.XS,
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
  fab: {
    position: 'absolute',
    right: SPACING.MD,
    bottom: SIZES.FAB_BOTTOM_OFFSET,
    minHeight: SIZES.MIN_TOUCH_SIZE + SPACING.XS,
    backgroundColor: COLORS.ACCENT,
    borderRadius: BORDER_RADIUS.PILL,
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.FLOATING,
  },
  fabPressed: {
    opacity: 0.85,
  },
  fabText: {
    ...TYPOGRAPHY.LABEL,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: SPACING.XS,
  },
});
