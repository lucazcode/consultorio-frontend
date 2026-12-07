import { apiFetch } from './apiClient';

/**
 * Autentica o profissional e devolve token e dados básicos.
 *
 * @param {string} email - E-mail informado.
 * @param {string} senha - Senha informada.
 * @returns {Promise<Object>} Resposta do backend com `token`, `tipo`, `expiraEm` e `profissional`.
 */
export async function login(email, senha) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: {
      email: String(email).trim(),
      senha,
    },
  });
}
