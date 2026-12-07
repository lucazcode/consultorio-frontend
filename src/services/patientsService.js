import { apiFetch } from './apiClient';

const TAMANHO_PAGINA = 100;

/**
 * Lista os pacientes do profissional autenticado.
 *
 * @param {string} [busca=''] - Trecho do nome para filtrar no servidor.
 * @returns {Promise<Array>} Resumos de pacientes (`conteudo` do envelope).
 */
export async function listar(busca = '') {
  const parametros = [`page=0`, `size=${TAMANHO_PAGINA}`, 'sort=nome,asc'];
  const termo = String(busca || '').trim();

  if (termo) {
    parametros.push(`busca=${encodeURIComponent(termo)}`);
  }

  const pagina = await apiFetch(`/pacientes?${parametros.join('&')}`);
  return Array.isArray(pagina?.conteudo) ? pagina.conteudo : [];
}

/**
 * Busca a ficha completa de um paciente.
 *
 * @param {string} id - UUID do paciente.
 * @returns {Promise<Object>} Ficha completa.
 */
export async function buscarPorId(id) {
  return apiFetch(`/pacientes/${id}`);
}

/**
 * Cria um paciente.
 *
 * @param {Object} dadosPaciente - Payload no contrato do backend.
 * @returns {Promise<Object>} Ficha criada.
 */
export async function criar(dadosPaciente) {
  return apiFetch('/pacientes', {
    method: 'POST',
    body: dadosPaciente,
  });
}

/**
 * Atualiza a ficha de um paciente.
 *
 * @param {string} id - UUID do paciente.
 * @param {Object} dadosAtualizados - Payload no contrato do backend.
 * @returns {Promise<Object>} Ficha atualizada.
 */
export async function atualizar(id, dadosAtualizados) {
  return apiFetch(`/pacientes/${id}`, {
    method: 'PUT',
    body: dadosAtualizados,
  });
}

/**
 * Remove um paciente e seus dados dependentes.
 *
 * @param {string} id - UUID do paciente.
 * @returns {Promise<void>}
 */
export async function remover(id) {
  await apiFetch(`/pacientes/${id}`, { method: 'DELETE' });
}

/**
 * Lista as anotações de um paciente (mais recente primeiro).
 *
 * @param {string} id - UUID do paciente.
 * @returns {Promise<Array>} Anotações.
 */
export async function listarAnotacoes(id) {
  const anotacoes = await apiFetch(`/pacientes/${id}/anotacoes`);
  return Array.isArray(anotacoes) ? anotacoes : [];
}

/**
 * Cria uma anotação. A data/hora é definida pelo servidor.
 *
 * @param {string} id - UUID do paciente.
 * @param {string} texto - Texto da anotação.
 * @returns {Promise<Object>} Anotação criada.
 */
export async function criarAnotacao(id, texto) {
  return apiFetch(`/pacientes/${id}/anotacoes`, {
    method: 'POST',
    body: { texto },
  });
}

/**
 * Lista os questionários aplicados ao paciente, já com as respostas.
 *
 * @param {string} id - UUID do paciente.
 * @returns {Promise<Array>} Questionários aplicados (mais recente primeiro).
 */
export async function listarQuestionarios(id) {
  const questionarios = await apiFetch(`/pacientes/${id}/questionarios`);
  return Array.isArray(questionarios) ? questionarios : [];
}

/**
 * Aplica ao paciente um questionário já existente (criado no menu Questionários).
 *
 * @param {string} id - UUID do paciente.
 * @param {Object} dados - `{ questionarioId, respostas }`, em que cada resposta tem
 *   `perguntaId` e `texto` (pergunta de texto) ou `opcoesSelecionadas` (perguntas de escolha).
 * @returns {Promise<Object>} Questionário aplicado.
 */
export async function aplicarQuestionario(id, dados) {
  return apiFetch(`/pacientes/${id}/questionarios`, {
    method: 'POST',
    body: dados,
  });
}

/**
 * Exclui definitivamente um questionário aplicado e suas respostas.
 *
 * @param {string} id - UUID do paciente.
 * @param {string} aplicadoId - UUID do questionário aplicado.
 * @returns {Promise<void>}
 */
export async function excluirQuestionarioAplicado(id, aplicadoId) {
  await apiFetch(`/pacientes/${id}/questionarios/${aplicadoId}`, { method: 'DELETE' });
}
