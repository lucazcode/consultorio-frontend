import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import PropTypes from 'prop-types';
import * as questionariosService from '../services/questionariosService';
import { useAuth } from './AuthContext';

const paraResumo = (questionario) => ({
  id: questionario.id,
  titulo: questionario.titulo,
  descricao: questionario.descricao,
  totalPerguntas: Array.isArray(questionario.perguntas) ? questionario.perguntas.length : 0,
  criadoEm: questionario.criadoEm,
});

const ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_MODELOS: 'SET_MODELOS',
  SET_ERROR: 'SET_ERROR',
  ADD_MODELO: 'ADD_MODELO',
  REMOVE_MODELO: 'REMOVE_MODELO',
  RESET: 'RESET',
};

const initialState = {
  modelos: [],
  carregando: false,
  erro: '',
  carregado: false,
};

function questionnairesReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_LOADING:
      return { ...state, carregando: true, erro: '' };

    case ACTIONS.SET_MODELOS:
      return { ...state, modelos: action.payload, carregando: false, erro: '', carregado: true };

    case ACTIONS.SET_ERROR:
      return { ...state, carregando: false, erro: action.payload, carregado: true };

    case ACTIONS.ADD_MODELO:
      return {
        ...state,
        modelos: [
          paraResumo(action.payload),
          ...state.modelos.filter((item) => item.id !== action.payload.id),
        ],
      };

    case ACTIONS.REMOVE_MODELO:
      return { ...state, modelos: state.modelos.filter((item) => item.id !== action.payload) };

    case ACTIONS.RESET:
      return { ...initialState };

    default:
      return state;
  }
}

const QuestionnairesContext = createContext(null);

/**
 * Provê os modelos de questionário do profissional (menu Questionários).
 *
 * A lista é carregada ao autenticar e descartada no logout. Criação e exclusão
 * mantêm a lista local em sincronia sem precisar recarregar.
 */
export function QuestionnairesProvider({ children }) {
  const { autenticado } = useAuth();
  const [state, dispatch] = useReducer(questionnairesReducer, initialState);

  const carregarModelos = useCallback(async () => {
    dispatch({ type: ACTIONS.SET_LOADING });
    try {
      const lista = await questionariosService.listar();
      dispatch({ type: ACTIONS.SET_MODELOS, payload: lista });
      return lista;
    } catch (error) {
      dispatch({
        type: ACTIONS.SET_ERROR,
        payload: error?.message || 'Não foi possível carregar os questionários.',
      });
      return [];
    }
  }, []);

  useEffect(() => {
    if (autenticado) {
      carregarModelos();
    } else {
      dispatch({ type: ACTIONS.RESET });
    }
  }, [autenticado, carregarModelos]);

  const buscarModelo = useCallback((id) => questionariosService.buscarPorId(id), []);

  const criarModelo = useCallback(async (dados) => {
    const criado = await questionariosService.criar(dados);
    dispatch({ type: ACTIONS.ADD_MODELO, payload: criado });
    return criado;
  }, []);

  const excluirModelo = useCallback(async (id) => {
    await questionariosService.excluir(id);
    dispatch({ type: ACTIONS.REMOVE_MODELO, payload: id });
  }, []);

  const value = useMemo(
    () => ({
      modelos: state.modelos,
      carregando: state.carregando,
      erro: state.erro,
      carregado: state.carregado,
      carregarModelos,
      buscarModelo,
      criarModelo,
      excluirModelo,
    }),
    [
      state.modelos,
      state.carregando,
      state.erro,
      state.carregado,
      carregarModelos,
      buscarModelo,
      criarModelo,
      excluirModelo,
    ],
  );

  return <QuestionnairesContext.Provider value={value}>{children}</QuestionnairesContext.Provider>;
}

QuestionnairesProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Hook para acessar os modelos de questionário e suas operações.
 *
 * @returns {Object} Lista de modelos, estado de carga e ações de criar/buscar/excluir.
 */
export function useQuestionnaires() {
  const context = useContext(QuestionnairesContext);
  if (!context) {
    throw new Error('useQuestionnaires deve ser utilizado dentro de um QuestionnairesProvider.');
  }
  return context;
}
