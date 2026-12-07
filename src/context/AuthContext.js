import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import * as authService from '../services/authService';
import { setAuthToken } from '../services/apiClient';

const AuthContext = createContext(null);

/**
 * Provê a sessão do profissional autenticado.
 *
 * O token é mantido apenas em memória, conforme o contrato stateless da API.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [profissional, setProfissional] = useState(null);
  const [entrando, setEntrando] = useState(false);

  const entrar = useCallback(async (email, senha) => {
    setEntrando(true);
    try {
      const dados = await authService.login(email, senha);
      setAuthToken(dados?.token || null);
      setToken(dados?.token || null);
      setProfissional(dados?.profissional || null);
      return dados;
    } finally {
      setEntrando(false);
    }
  }, []);

  const sair = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setProfissional(null);
  }, []);

  const autenticado = Boolean(token);

  const value = useMemo(
    () => ({
      token,
      profissional,
      autenticado,
      entrando,
      entrar,
      sair,
    }),
    [token, profissional, autenticado, entrando, entrar, sair],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Hook de acesso à sessão autenticada.
 *
 * @returns {Object} Sessão, estado de login e ações de entrar/sair.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}
