import { API_BASE_URL } from '../config/api';

const TIMEOUT_PADRAO_MS = 15000;

let tokenAtual = null;

/**
 * Define o token JWT usado nas próximas requisições.
 *
 * @param {string|null} token - Token Bearer ou null para limpar a sessão.
 */
export function setAuthToken(token) {
  tokenAtual = token || null;
}

/**
 * Erro padronizado de comunicação com a API.
 *
 * Carrega o status HTTP e a lista de erros de validação devolvida pelo backend
 * no formato RFC 7807.
 */
export class ApiError extends Error {
  constructor(mensagem, { status = 0, erros = [], problem = null } = {}) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.erros = erros;
    this.problem = problem;
  }
}

/**
 * Monta uma mensagem legível a partir do corpo RFC 7807.
 *
 * @param {Object|null} problem - Corpo do erro.
 * @param {string} fallback - Mensagem usada quando o corpo não traz detalhe.
 * @returns {string} Mensagem final.
 */
function montarMensagem(problem, fallback) {
  const detalhe = problem?.detail || problem?.title || fallback;
  const erros = Array.isArray(problem?.erros) ? problem.erros : [];

  if (erros.length === 0) {
    return detalhe;
  }

  const linhas = erros
    .map((erro) => (erro.campo ? `${erro.campo}: ${erro.mensagem}` : erro.mensagem))
    .filter(Boolean)
    .join('\n');

  return linhas ? `${detalhe}\n${linhas}` : detalhe;
}

/**
 * Executa uma chamada HTTP na API, já com token, timeout e tratamento de erros.
 *
 * @param {string} caminho - Caminho relativo à URL base (ex.: `/pacientes`).
 * @param {Object} [options] - Opções da requisição.
 * @param {string} [options.method='GET'] - Método HTTP.
 * @param {Object} [options.body] - Corpo serializado como JSON.
 * @param {Object} [options.headers] - Cabeçalhos adicionais.
 * @param {number} [options.timeout] - Tempo limite em milissegundos.
 * @returns {Promise<any>} Corpo da resposta já convertido, ou null em 204.
 */
export async function apiFetch(
  caminho,
  { method = 'GET', body, headers = {}, timeout = TIMEOUT_PADRAO_MS } = {},
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE_URL}${caminho}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(tokenAtual ? { Authorization: `Bearer ${tokenAtual}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 204) {
      return null;
    }

    const texto = await response.text();
    let dados = null;

    if (texto) {
      try {
        dados = JSON.parse(texto);
      } catch {
        dados = null;
      }
    }

    if (!response.ok) {
      throw new ApiError(montarMensagem(dados, `Falha na requisição (HTTP ${response.status}).`), {
        status: response.status,
        erros: Array.isArray(dados?.erros) ? dados.erros : [],
        problem: dados,
      });
    }

    return dados;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new ApiError('Tempo esgotado ao contatar o servidor. Tente novamente.', {
        status: 0,
      });
    }

    throw new ApiError(
      'Não foi possível conectar à API. Verifique se o backend está em execução.',
      { status: 0 },
    );
  } finally {
    clearTimeout(timer);
  }
}
