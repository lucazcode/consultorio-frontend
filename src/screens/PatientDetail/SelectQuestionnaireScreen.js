import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, EmptyState, Header } from '../../components';
import { useQuestionnaires } from '../../context/QuestionnairesContext';
import { ROUTES } from '../../navigation/routes';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

export default function SelectQuestionnaireScreen({ navigation, route }) {
  const patientId = route?.params?.patientId;
  const patientName = route?.params?.patientName || '';
  const { modelos, carregando, erro, carregado, carregarModelos } = useQuestionnaires();

  const handleSelect = useCallback(
    (questionarioId) => {
      navigation.navigate(ROUTES.FILL_QUESTIONNAIRE, { patientId, patientName, questionarioId });
    },
    [navigation, patientId, patientName],
  );

  const handleCreateModel = useCallback(() => {
    navigation.navigate(ROUTES.QUESTIONNAIRE_BUILDER);
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }) => (
      <Card style={styles.itemCard}>
        <Pressable
          onPress={() => handleSelect(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Aplicar questionário ${item.titulo}`}
          style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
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
              {item.totalPerguntas} {item.totalPerguntas === 1 ? 'pergunta' : 'perguntas'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={SIZES.ICON_SM} color={COLORS.PRIMARY} />
        </Pressable>
      </Card>
    ),
    [handleSelect],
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

    if (carregando && !carregado) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (erro && modelos.length === 0) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="cloud-offline-outline"
            title="Não foi possível carregar os questionários"
            description={erro}
            actionLabel="Tentar novamente"
            onAction={carregarModelos}
          />
        </View>
      );
    }

    if (modelos.length === 0) {
      return (
        <View style={styles.centered}>
          <EmptyState
            iconName="clipboard-outline"
            title="Você ainda não criou nenhum questionário"
            description="Crie um questionário no menu Questionários para poder aplicá-lo aos pacientes."
            actionLabel="Criar questionário"
            onAction={handleCreateModel}
          />
        </View>
      );
    }

    return (
      <FlatList
        data={modelos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <Text style={styles.intro}>
            Escolha o questionário que será aplicado{patientName ? ` a ${patientName}` : ''}.
          </Text>
        }
        contentContainerStyle={styles.listContent}
        refreshing={carregando}
        onRefresh={carregarModelos}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Aplicar questionário"
        subtitle={patientName}
        onBack={() => navigation.goBack()}
      />
      {renderContent()}
    </SafeAreaView>
  );
}

SelectQuestionnaireScreen.propTypes = {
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
  intro: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.MD,
  },
  separator: {
    height: SPACING.SM,
  },
  itemCard: {
    padding: SPACING.XS,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.SM,
    borderRadius: BORDER_RADIUS.MD,
  },
  itemPressed: {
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
});
