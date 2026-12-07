import { apiFetch } from './apiClient';

/**
 * Lista os questionários (modelos) criados pelo profissional.
 *
 * @returns {Promise<Array>} Resumos, do mais recente para o mais antigo.
 */
export async function listar() {
  const modelos = await apiFetch('/questionarios');
  return Array.isArray(modelos) ? modelos : [];
}

/**
 * Busca um questionário com todas as perguntas e alternativas.
 *
 * @param {string} id - UUID do questionário.
 * @returns {Promise<Object>} Questionário completo.
 */
export async function buscarPorId(id) {
  return apiFetch(`/questionarios/${id}`);
}

/**
 * Cria um questionário no estilo formulário.
 *
 * @param {Object} dados - `{ titulo, descricao, perguntas }`, em que cada pergunta tem
 *   `enunciado`, `tipo`, `obrigatoria` e `opcoes`.
 * @returns {Promise<Object>} Questionário criado.
 */
export async function criar(dados) {
  return apiFetch('/questionarios', {
    method: 'POST',
    body: dados,
  });
}

/**
 * Exclui um questionário. Os já aplicados a pacientes são mantidos pelo backend.
 *
 * @param {string} id - UUID do questionário.
 * @returns {Promise<void>}
 */
export async function excluir(id) {
  await apiFetch(`/questionarios/${id}`, { method: 'DELETE' });
}
