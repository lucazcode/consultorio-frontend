import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import PropTypes from 'prop-types';
import * as patientsService from '../services/patientsService';
import { useAuth } from './AuthContext';

const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_PATIENTS: 'SET_PATIENTS',
  SET_DETAIL: 'SET_DETAIL',
  ADD_PATIENT: 'ADD_PATIENT',
  UPDATE_PATIENT: 'UPDATE_PATIENT',
  REMOVE_PATIENT: 'REMOVE_PATIENT',
  ADD_ANOTACAO: 'ADD_ANOTACAO',
  SET_QUESTIONARIOS: 'SET_QUESTIONARIOS',
  ADD_QUESTIONARIO: 'ADD_QUESTIONARIO',
  REMOVE_QUESTIONARIO: 'REMOVE_QUESTIONARIO',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
};

const initialState = {
  patients: [],
  details: {},
  loading: false,
  error: null,
  carregado: false,
};

const ordenarPorNome = (lista) =>
  [...lista].sort((a, b) =>
    String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', {
      sensitivity: 'base',
    }),
  );

const paraResumo = (paciente) => ({
  id: paciente.id,
  nome: paciente.nome,
  dataNascimento: paciente.dataNascimento,
  telefone: paciente.telefone,
  sexo: paciente.sexo,
  menorDeIdade: Boolean(paciente.menorDeIdade),
});

function patientsReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, loading: true, error: null };

    case ACTIONS.SET_PATIENTS:
      return {
        ...state,
        patients: action.payload,
        loading: false,
        error: null,
        carregado: true,
      };

    case ACTIONS.SET_DETAIL:
      return {
        ...state,
        details: { ...state.details, [action.payload.id]: action.payload },
      };

    case ACTIONS.ADD_PATIENT: {
      const paciente = action.payload;
      const semDuplicado = state.patients.filter((item) => item.id !== paciente.id);
      return {
        ...state,
        patients: ordenarPorNome([paraResumo(paciente), ...semDuplicado]),
        details: { ...state.details, [paciente.id]: paciente },
        loading: false,
        error: null,
      };
    }

    case ACTIONS.UPDATE_PATIENT: {
      const paciente = action.payload;
      const existe = state.patients.some((item) => item.id === paciente.id);
      const lista = existe
        ? state.patients.map((item) => (item.id === paciente.id ? paraResumo(paciente) : item))
        : [paraResumo(paciente), ...state.patients];

      return {
        ...state,
        patients: ordenarPorNome(lista),
        details: { ...state.details, [paciente.id]: paciente },
        loading: false,
        error: null,
      };
    }

    case ACTIONS.REMOVE_PATIENT: {
      const details = { ...state.details };
      delete details[action.payload];
      return {
        ...state,
        patients: state.patients.filter((item) => item.id !== action.payload),
        details,
      };
    }

    case ACTIONS.ADD_ANOTACAO: {
      const { pacienteId, anotacao } = action.payload;
      const paciente = state.details[pacienteId];
      if (!paciente) {
        return state;
      }

      const anotacoes = (paciente.anotacoes || []).filter((item) => item.id !== anotacao.id);
      return {
        ...state,
        details: {
          ...state.details,
          [pacienteId]: { ...paciente, anotacoes: [anotacao, ...anotacoes] },
        },
      };
    }

    case ACTIONS.SET_QUESTIONARIOS: {
      const { pacienteId, questionarios } = action.payload;
      const paciente = state.details[pacienteId];
      if (!paciente) {
        return state;
      }
      return {
        ...state,
        details: {
          ...state.details,
          [pacienteId]: { ...paciente, questionarios },
        },
      };
    }

    case ACTIONS.ADD_QUESTIONARIO: {
      const { pacienteId, questionario } = action.payload;
      const paciente = state.details[pacienteId];
      if (!paciente) {
        return state;
      }
      const questionarios = (paciente.questionarios || []).filter(
        (item) => item.id !== questionario.id,
      );
      return {
        ...state,
        details: {
          ...state.details,
          [pacienteId]: { ...paciente, questionarios: [questionario, ...questionarios] },
        },
      };
    }

    case ACTIONS.REMOVE_QUESTIONARIO: {
      const { pacienteId, aplicadoId } = action.payload;
      const paciente = state.details[pacienteId];
      if (!paciente) {
        return state;
      }
      return {
        ...state,
        details: {
          ...state.details,
          [pacienteId]: {
            ...paciente,
            questionarios: (paciente.questionarios || []).filter((item) => item.id !== aplicadoId),
          },
        },
      };
    }

    case ACTIONS.SET_ERROR:
      return { ...state, loading: false, error: action.payload, carregado: true };

    case ACTIONS.RESET:
      return { ...initialState };

    default:
      return state;
  }
}

const PatientsContext = createContext(null);

/**
 * Provê o estado de pacientes e as operações que conversam com a API.
 *
 * A carga inicial acontece apenas quando há um profissional autenticado e os
 * dados são descartados no logout.
 */
export function PatientsProvider({ children }) {
  const { autenticado } = useAuth();
  const [state, dispatch] = useReducer(patientsReducer, initialState);
  const detailsRef = useRef(state.details);

  useEffect(() => {
    detailsRef.current = state.details;
  }, [state.details]);

  const carregarPacientes = useCallback(async () => {
    dispatch({ type: ACTIONS.SET_LOADING });
    try {
      const lista = await patientsService.listar();
      dispatch({ type: ACTIONS.SET_PATIENTS, payload: lista });
      return lista;
    } catch (error) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: error.message || 'Não foi possível carregar os pacientes.',
      });
      return [];
    }
  }, []);

  useEffect(() => {
    if (autenticado) {
      carregarPacientes();
    } else {
      dispatch({ type: ACTIONS.RESET });
    }
  }, [autenticado, carregarPacientes]);

  const buscarPacientePorId = useCallback((id) => state.details[id] || null, [state.details]);

  const carregarPaciente = useCallback(async (id, { forcar = false } = {}) => {
    if (!id) {
      return null;
    }

    if (!forcar && detailsRef.current[id]) {
      return detailsRef.current[id];
    }

    const paciente = await patientsService.buscarPorId(id);
    dispatch({ type: ACTIONS.SET_DETAIL, payload: paciente });
    return paciente;
  }, []);

  const criarPaciente = useCallback(async (dadosPaciente) => {
    const criado = await patientsService.criar(dadosPaciente);
    dispatch({ type: ACTIONS.ADD_PATIENT, payload: criado });
    return criado;
  }, []);

  const atualizarPaciente = useCallback(async (id, dadosAtualizados) => {
    const atualizado = await patientsService.atualizar(id, dadosAtualizados);
    dispatch({ type: ACTIONS.UPDATE_PATIENT, payload: atualizado });
    return atualizado;
  }, []);

  const removerPaciente = useCallback(async (id) => {
    await patientsService.remover(id);
    dispatch({ type: ACTIONS.REMOVE_PATIENT, payload: id });
  }, []);

  const adicionarAnotacao = useCallback(async (pacienteId, texto) => {
    const anotacao = await patientsService.criarAnotacao(pacienteId, String(texto).trim());
    dispatch({ type: ACTIONS.ADD_ANOTACAO, payload: { pacienteId, anotacao } });
    return anotacao;
  }, []);

  const listarQuestionarios = useCallback(async (pacienteId) => {
    const questionarios = await patientsService.listarQuestionarios(pacienteId);
    dispatch({ type: ACTIONS.SET_QUESTIONARIOS, payload: { pacienteId, questionarios } });
    return questionarios;
  }, []);

  const aplicarQuestionario = useCallback(async (pacienteId, dados) => {
    const questionario = await patientsService.aplicarQuestionario(pacienteId, dados);
    dispatch({ type: ACTIONS.ADD_QUESTIONARIO, payload: { pacienteId, questionario } });
    return questionario;
  }, []);

  const excluirQuestionarioAplicado = useCallback(async (pacienteId, aplicadoId) => {
    await patientsService.excluirQuestionarioAplicado(pacienteId, aplicadoId);
    dispatch({ type: ACTIONS.REMOVE_QUESTIONARIO, payload: { pacienteId, aplicadoId } });
  }, []);

  const value = useMemo(
    () => ({
      patients: state.patients,
      loading: state.loading,
      error: state.error,
      carregado: state.carregado,
      carregarPacientes,
      buscarPacientePorId,
      carregarPaciente,
      criarPaciente,
      atualizarPaciente,
      removerPaciente,
      adicionarAnotacao,
      listarQuestionarios,
      aplicarQuestionario,
      excluirQuestionarioAplicado,
    }),
    [
      state.patients,
      state.loading,
      state.error,
      state.carregado,
      carregarPacientes,
      buscarPacientePorId,
      carregarPaciente,
      criarPaciente,
      atualizarPaciente,
      removerPaciente,
      adicionarAnotacao,
      listarQuestionarios,
      aplicarQuestionario,
      excluirQuestionarioAplicado,
    ],
  );

  return <PatientsContext.Provider value={value}>{children}</PatientsContext.Provider>;
}

PatientsProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Hook para acessar o estado e as ações de pacientes do contexto global.
 *
 * @returns {Object} Estado de pacientes e operações CRUD.
 */
export function usePatients() {
  const context = useContext(PatientsContext);
  if (!context) {
    throw new Error('usePatients deve ser utilizado dentro de um PatientsProvider.');
  }
  return context;
}
