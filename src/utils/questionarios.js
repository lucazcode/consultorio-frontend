import {
  ehPerguntaDeEscolha,
  LIMITES_QUESTIONARIO,
  TIPO_PERGUNTA,
} from '../constants/questionarios';

let contadorChaves = 0;

/**
 * Gera uma chave local e estável para listas editáveis (perguntas e alternativas).
 *
 * @param {string} prefixo - Prefixo para facilitar a leitura em depuração.
 * @returns {string} Chave única durante a sessão.
 */
export function novaChave(prefixo = 'item') {
  contadorChaves += 1;
  return `${prefixo}-${contadorChaves}`;
}

/**
 * Colapsa espaços repetidos e remove as pontas, como faz o backend ao salvar.
 *
 * @param {string} texto - Texto digitado.
 * @returns {string} Texto normalizado (vazio quando só havia espaços).
 */
export function normalizarEspacos(texto) {
  return String(texto ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Cria uma alternativa vazia para o editor.
 *
 * @param {string} [texto=''] - Texto inicial.
 * @returns {{ key: string, texto: string }} Alternativa editável.
 */
export function criarAlternativaVazia(texto = '') {
  return { key: novaChave('opcao'), texto };
}

/**
 * Cria uma pergunta nova para o editor. Perguntas de escolha já nascem com
 * o mínimo de alternativas exigido pela API.
 *
 * @param {string} [tipo=TIPO_PERGUNTA.TEXTO] - Tipo inicial.
 * @returns {Object} Pergunta editável.
 */
export function criarPerguntaVazia(tipo = TIPO_PERGUNTA.TEXTO) {
  return {
    key: novaChave('pergunta'),
    enunciado: '',
    tipo,
    obrigatoria: false,
    opcoes: Array.from({ length: LIMITES_QUESTIONARIO.MINIMO_ALTERNATIVAS }, () =>
      criarAlternativaVazia(),
    ),
  };
}

/**
 * Duplica uma pergunta do editor, gerando novas chaves.
 *
 * @param {Object} pergunta - Pergunta de origem.
 * @returns {Object} Cópia independente.
 */
export function duplicarPergunta(pergunta) {
  return {
    ...pergunta,
    key: novaChave('pergunta'),
    opcoes: pergunta.opcoes.map((opcao) => criarAlternativaVazia(opcao.texto)),
  };
}

/**
 * Indica se o editor já tem algo digitado (usado para confirmar o descarte).
 *
 * @param {{ titulo: string, descricao: string, perguntas: Array }} formulario - Estado do editor.
 * @returns {boolean} True quando há conteúdo que seria perdido.
 */
export function formularioTemConteudo({ titulo, descricao, perguntas }) {
  if (titulo.trim() || descricao.trim() || perguntas.length > 1) {
    return true;
  }
  return perguntas.some(
    (pergunta) =>
      pergunta.enunciado.trim() ||
      pergunta.obrigatoria ||
      pergunta.tipo !== TIPO_PERGUNTA.TEXTO ||
      pergunta.opcoes.some((opcao) => opcao.texto.trim()),
  );
}

/**
 * Valida o questionário em criação com as mesmas regras do backend.
 *
 * @param {{ titulo: string, descricao: string, perguntas: Array }} formulario - Estado do editor.
 * @returns {{ valido: boolean, titulo: string, descricao: string, geral: string,
 *   perguntas: Object<string, { enunciado?: string, opcoes?: string }> }} Resultado com
 *   mensagens por campo; `perguntas` é indexado pela chave local da pergunta.
 */
export function validarQuestionario({ titulo, descricao, perguntas }) {
  const erros = { titulo: '', descricao: '', geral: '', perguntas: {} };

  if (!normalizarEspacos(titulo)) {
    erros.titulo = 'Informe o título do questionário.';
  } else if (normalizarEspacos(titulo).length > LIMITES_QUESTIONARIO.TITULO) {
    erros.titulo = `O título deve ter no máximo ${LIMITES_QUESTIONARIO.TITULO} caracteres.`;
  }

  if (descricao.trim().length > LIMITES_QUESTIONARIO.DESCRICAO) {
    erros.descricao = `A descrição deve ter no máximo ${LIMITES_QUESTIONARIO.DESCRICAO} caracteres.`;
  }

  if (perguntas.length === 0) {
    erros.geral = 'Adicione ao menos uma pergunta.';
  } else if (perguntas.length > LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS) {
    erros.geral = `O questionário pode ter no máximo ${LIMITES_QUESTIONARIO.MAXIMO_PERGUNTAS} perguntas.`;
  }

  perguntas.forEach((pergunta) => {
    const erroPergunta = {};

    if (!normalizarEspacos(pergunta.enunciado)) {
      erroPergunta.enunciado = 'Escreva o enunciado da pergunta.';
    }

    if (ehPerguntaDeEscolha(pergunta.tipo)) {
      const textos = pergunta.opcoes.map((opcao) => normalizarEspacos(opcao.texto));
      const repetidas = new Set(textos.map((texto) => texto.toLowerCase())).size !== textos.length;

      if (textos.some((texto) => !texto)) {
        erroPergunta.opcoes = 'Preencha ou remova as alternativas em branco.';
      } else if (repetidas) {
        erroPergunta.opcoes = 'Há alternativas repetidas. Cada uma deve ser diferente.';
      } else if (textos.length < LIMITES_QUESTIONARIO.MINIMO_ALTERNATIVAS) {
        erroPergunta.opcoes = `Adicione ao menos ${LIMITES_QUESTIONARIO.MINIMO_ALTERNATIVAS} alternativas.`;
      }
    }

    if (erroPergunta.enunciado || erroPergunta.opcoes) {
      erros.perguntas[pergunta.key] = erroPergunta;
    }
  });

  const valido =
    !erros.titulo && !erros.descricao && !erros.geral && Object.keys(erros.perguntas).length === 0;

  return { valido, ...erros };
}

/**
 * Monta o corpo de `POST /questionarios` a partir do estado do editor.
 *
 * @param {{ titulo: string, descricao: string, perguntas: Array }} formulario - Estado do editor.
 * @returns {Object} Payload no contrato da API.
 */
export function montarPayloadQuestionario({ titulo, descricao, perguntas }) {
  return {
    titulo: normalizarEspacos(titulo),
    descricao: descricao.trim() || null,
    perguntas: perguntas.map((pergunta) => ({
      enunciado: normalizarEspacos(pergunta.enunciado),
      tipo: pergunta.tipo,
      obrigatoria: pergunta.obrigatoria,
      opcoes: ehPerguntaDeEscolha(pergunta.tipo)
        ? pergunta.opcoes.map((opcao) => normalizarEspacos(opcao.texto))
        : [],
    })),
  };
}

/**
 * Cria o estado inicial das respostas de um questionário.
 *
 * @param {Object} modelo - Questionário completo vindo da API.
 * @returns {Object<string, { texto: string, selecionadas: string[] }>} Respostas por `perguntaId`.
 */
export function criarRespostasIniciais(modelo) {
  return (modelo?.perguntas || []).reduce((acc, pergunta) => {
    acc[pergunta.id] = { texto: '', selecionadas: [] };
    return acc;
  }, {});
}

/**
 * Aplica o toque em uma alternativa: múltipla escolha mantém no máximo uma
 * (tocar de novo desmarca) e caixas de seleção alternam cada opção.
 *
 * @param {string[]} selecionadas - Alternativas hoje marcadas.
 * @param {string} tipo - Tipo da pergunta.
 * @param {string} opcao - Alternativa tocada.
 * @returns {string[]} Nova seleção.
 */
export function alternarOpcao(selecionadas, tipo, opcao) {
  const jaMarcada = selecionadas.includes(opcao);

  if (tipo === TIPO_PERGUNTA.MULTIPLA_ESCOLHA) {
    return jaMarcada ? [] : [opcao];
  }

  return jaMarcada ? selecionadas.filter((item) => item !== opcao) : [...selecionadas, opcao];
}

/**
 * Indica se uma pergunta tem resposta preenchida.
 *
 * @param {Object} pergunta - Pergunta do modelo.
 * @param {{ texto: string, selecionadas: string[] }} resposta - Resposta atual.
 * @returns {boolean} True quando há texto ou ao menos uma alternativa marcada.
 */
export function perguntaRespondida(pergunta, resposta) {
  if (!resposta) {
    return false;
  }
  return ehPerguntaDeEscolha(pergunta.tipo)
    ? resposta.selecionadas.length > 0
    : resposta.texto.trim().length > 0;
}

/**
 * Confere as perguntas obrigatórias do questionário.
 *
 * @param {Object} modelo - Questionário completo.
 * @param {Object} respostas - Respostas por `perguntaId`.
 * @returns {Object<string, string>} Mensagem de erro por `perguntaId` (vazio se tudo certo).
 */
export function validarRespostas(modelo, respostas) {
  const erros = {};
  (modelo?.perguntas || []).forEach((pergunta) => {
    if (pergunta.obrigatoria && !perguntaRespondida(pergunta, respostas[pergunta.id])) {
      erros[pergunta.id] = 'Esta pergunta é obrigatória.';
    }
  });
  return erros;
}

/**
 * Monta o corpo de `POST /pacientes/{id}/questionarios`.
 *
 * @param {Object} modelo - Questionário completo.
 * @param {Object} respostas - Respostas por `perguntaId`.
 * @returns {{ questionarioId: string, respostas: Array }} Payload no contrato da API.
 */
export function montarPayloadAplicacao(modelo, respostas) {
  return {
    questionarioId: modelo.id,
    respostas: modelo.perguntas.map((pergunta) => {
      const resposta = respostas[pergunta.id] || { texto: '', selecionadas: [] };

      return ehPerguntaDeEscolha(pergunta.tipo)
        ? { perguntaId: pergunta.id, opcoesSelecionadas: resposta.selecionadas }
        : { perguntaId: pergunta.id, texto: resposta.texto.trim() };
    }),
  };
}
