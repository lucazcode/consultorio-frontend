import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState, Header, Input } from '../../components';
import { usePatients } from '../../context/PatientsContext';
import { ROUTES } from '../../navigation/routes';
import { BORDER_RADIUS, COLORS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { normalizarTextoBusca } from '../../utils/formatadores';
import PatientListItem from './PatientListItem';

export default function PatientsListScreen({ navigation }) {
  const { patients, loading, error, carregarPacientes } = usePatients();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPatients = useMemo(() => {
    const termo = normalizarTextoBusca(searchQuery);
    if (!termo) {
      return patients;
    }

    return patients.filter((patient) => normalizarTextoBusca(patient.nome).includes(termo));
  }, [patients, searchQuery]);

  const handleOpenPatient = useCallback(
    (patientId) => {
      navigation.navigate(ROUTES.PATIENT_DETAIL, { patientId });
    },
    [navigation],
  );

  const handleCreatePatient = useCallback(() => {
    navigation.navigate(ROUTES.PATIENT_FORM);
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }) => <PatientListItem patient={item} onPress={handleOpenPatient} />,
    [handleOpenPatient],
  );

  const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

  const renderEmpty = useCallback(() => {
    if (searchQuery.trim()) {
      return (
        <EmptyState
          iconName="search-outline"
          title="Nenhum paciente encontrado"
          description={`Não encontramos resultados para "${searchQuery.trim()}".`}
          actionLabel="Limpar busca"
          onAction={() => setSearchQuery('')}
        />
      );
    }

    return (
      <EmptyState
        iconName="people-outline"
        title="Nenhum paciente cadastrado"
        description="Cadastre o primeiro paciente para começar a organizar fichas e prontuários."
        actionLabel="Criar novo paciente"
        onAction={handleCreatePatient}
      />
    );
  }, [handleCreatePatient, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Pacientes"
        subtitle={`${filteredPatients.length} ${filteredPatients.length === 1 ? 'registro' : 'registros'}`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.searchContainer}>
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar paciente por nome..."
          leftIconName="search-outline"
          rightIconName={searchQuery ? 'close-circle-outline' : null}
          onRightIconPress={searchQuery ? () => setSearchQuery('') : null}
          rightIconLabel="Limpar busca"
          accessibilityLabel="Campo de busca de pacientes por nome"
          containerStyle={styles.searchInputContainer}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      ) : error && patients.length === 0 ? (
        <View style={styles.loadingContainer}>
          <EmptyState
            iconName="cloud-offline-outline"
            title="Não foi possível carregar os pacientes"
            description={error}
            actionLabel="Tentar novamente"
            onAction={carregarPacientes}
          />
        </View>
      ) : (
        <FlatList
          data={filteredPatients}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={renderSeparator}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <Pressable
        onPress={handleCreatePatient}
        accessibilityRole="button"
        accessibilityLabel="Criar novo paciente"
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <Ionicons name="add" size={SIZES.ICON_MD} color={COLORS.TEXT_PRIMARY} />
        <Text style={styles.fabText}>Criar novo paciente</Text>
      </Pressable>
    </SafeAreaView>
  );
}

PatientsListScreen.propTypes = {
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
  searchContainer: {
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.MD,
    paddingBottom: SPACING.XS,
  },
  searchInputContainer: {
    marginBottom: 0,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: SPACING.MD,
    paddingBottom: SIZES.LIST_BOTTOM_PADDING,
    flexGrow: 1,
  },
  separator: {
    height: SPACING.SM,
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
