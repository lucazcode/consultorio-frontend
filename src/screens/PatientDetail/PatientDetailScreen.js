import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, Header, SectionTabs } from '../../components';
import { PATIENT_DETAIL_TABS } from '../../constants/options';
import { usePatients } from '../../context/PatientsContext';
import { ROUTES } from '../../navigation/routes';
import { COLORS } from '../../theme';
import { avisar, confirmar } from '../../utils/dialogo';
import FichaSection from './FichaSection';
import ProntuarioSection from './ProntuarioSection';

export default function PatientDetailScreen({ navigation, route }) {
  const { patientId } = route.params;
  const { buscarPacientePorId, carregarPaciente, removerPaciente } = usePatients();
  const [activeTab, setActiveTab] = useState('ficha');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  const patient = buscarPacientePorId(patientId);

  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        await carregarPaciente(patientId, { forcar: true });
        if (ativo) {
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
  }, [carregarPaciente, patientId, tentativa]);

  const tentarNovamente = useCallback(() => {
    setCarregando(true);
    setTentativa((valor) => valor + 1);
  }, []);

  const handleEditPatient = useCallback(() => {
    navigation.navigate(ROUTES.PATIENT_FORM, { patientId });
  }, [navigation, patientId]);

  const handleOpenQuestionnaires = useCallback(() => {
    navigation.navigate(ROUTES.QUESTIONNAIRES, {
      patientId,
      patientName: patient?.nome || '',
    });
  }, [navigation, patient?.nome, patientId]);

  const handleDeletePatient = useCallback(() => {
    confirmar({
      titulo: 'Excluir paciente?',
      mensagem: 'A ficha, as anotações e os questionários serão removidos permanentemente.',
      textoConfirmar: 'Excluir',
      onConfirmar: async () => {
        try {
          await removerPaciente(patientId);
          navigation.goBack();
        } catch (error) {
          avisar(
            'Não foi possível excluir',
            error?.message || 'Ocorreu um erro ao excluir o paciente. Tente novamente.',
          );
        }
      },
    });
  }, [navigation, patientId, removerPaciente]);

  if (!patient && carregando) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="Paciente" onBack={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  if (!patient) {
    const naoEncontrado = erro?.status === 404;

    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="Paciente" onBack={() => navigation.goBack()} />
        <EmptyState
          iconName={naoEncontrado ? 'alert-circle-outline' : 'cloud-offline-outline'}
          title={naoEncontrado ? 'Paciente não encontrado' : 'Falha ao carregar a ficha'}
          description={
            naoEncontrado
              ? 'Não foi possível localizar o registro solicitado.'
              : erro?.message || 'Verifique sua conexão e tente novamente.'
          }
          actionLabel={naoEncontrado ? 'Voltar para a lista' : 'Tentar novamente'}
          onAction={naoEncontrado ? () => navigation.goBack() : tentarNovamente}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title={patient.nome} onBack={() => navigation.goBack()} />
      <SectionTabs tabs={PATIENT_DETAIL_TABS} activeTab={activeTab} onChangeTab={setActiveTab} />

      {activeTab === 'ficha' ? (
        <FichaSection patient={patient} onEdit={handleEditPatient} onDelete={handleDeletePatient} />
      ) : (
        <ProntuarioSection patient={patient} onOpenQuestionnaires={handleOpenQuestionnaires} />
      )}
    </SafeAreaView>
  );
}

PatientDetailScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
    navigate: PropTypes.func.isRequired,
  }).isRequired,
  route: PropTypes.shape({
    params: PropTypes.shape({
      patientId: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
