/**
 * Tipos de pergunta aceitos pela API (enum `TipoPergunta`).
 */
export const TIPO_PERGUNTA = {
  TEXTO: 'TEXTO',
  MULTIPLA_ESCOLHA: 'MULTIPLA_ESCOLHA',
  CAIXAS_SELECAO: 'CAIXAS_SELECAO',
};

export const TIPO_PERGUNTA_OPTIONS = [
  { label: 'Texto', value: TIPO_PERGUNTA.TEXTO },
  { label: 'Múltipla escolha', value: TIPO_PERGUNTA.MULTIPLA_ESCOLHA },
  { label: 'Caixas de seleção', value: TIPO_PERGUNTA.CAIXAS_SELECAO },
];

/**
 * Limites validados pelo backend (`RegrasNegocio`). Validar no cliente evita
 * uma ida e volta à API só para descobrir que o formulário está inválido.
 */
export const LIMITES_QUESTIONARIO = {
  TITULO: 150,
  DESCRICAO: 2000,
  ENUNCIADO: 500,
  ALTERNATIVA: 200,
  RESPOSTA_TEXTO: 5000,
  MAXIMO_PERGUNTAS: 50,
  MAXIMO_ALTERNATIVAS: 20,
  MINIMO_ALTERNATIVAS: 2,
};

/**
 * Indica se a pergunta é respondida escolhendo alternativas.
 *
 * @param {string} tipo - Valor de `TipoPergunta`.
 * @returns {boolean} True para múltipla escolha e caixas de seleção.
 */
export function ehPerguntaDeEscolha(tipo) {
  return tipo === TIPO_PERGUNTA.MULTIPLA_ESCOLHA || tipo === TIPO_PERGUNTA.CAIXAS_SELECAO;
}

/**
 * Converte o enum técnico no rótulo exibido na interface.
 *
 * @param {string} tipo - Valor de `TipoPergunta`.
 * @returns {string} Rótulo em português.
 */
export function rotuloTipoPergunta(tipo) {
  return TIPO_PERGUNTA_OPTIONS.find((opcao) => opcao.value === tipo)?.label || tipo || '';
}
