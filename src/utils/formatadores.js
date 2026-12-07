/**
 * Converte uma string ISO (YYYY-MM-DD ou ISO completo) em objeto Date no fuso local,
 * evitando deslocamento de um dia causado por interpretação UTC.
 *
 * @param {string} dataISO - Data no formato ISO.
 * @returns {Date|null} Instância Date ou null caso seja inválida.
 */
export function parseISODateLocal(dataISO) {
  if (!dataISO || typeof dataISO !== 'string') {
    return null;
  }

  const apenasData = dataISO.slice(0, 10);
  const partes = apenasData.split('-').map(Number);

  if (partes.length !== 3 || partes.some(Number.isNaN)) {
    return null;
  }

  const [ano, mes, dia] = partes;
  const data = new Date(ano, mes - 1, dia);

  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    return null;
  }

  return data;
}

/**
 * Formata um objeto Date para string ISO curta (YYYY-MM-DD).
 *
 * @param {Date} date - Objeto Date válido.
 * @returns {string} Data formatada como YYYY-MM-DD.
 */
export function formatDateToISO(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '';
  }

  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Converte uma data ISO (YYYY-MM-DD) para o padrão brasileiro (DD/MM/AAAA).
 *
 * @param {string} dataISO - Data em formato ISO.
 * @returns {string} Data formatada em DD/MM/AAAA ou string vazia.
 */
export function formatISODateToBR(dataISO) {
  const data = parseISODateLocal(dataISO);
  if (!data) {
    return '';
  }

  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

/**
 * Formata um timestamp ISO completo para data e hora no padrão brasileiro.
 *
 * @param {string} timestampISO - Data e hora em formato ISO.
 * @returns {string} String no formato "DD/MM/AAAA às HH:mm".
 */
export function formatDateTimeBR(timestampISO) {
  if (!timestampISO) {
    return '';
  }

  const data = new Date(timestampISO);
  if (Number.isNaN(data.getTime())) {
    return '';
  }

  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

/**
 * Extrai até duas iniciais de um nome completo para exibição em avatares.
 *
 * @param {string} nome - Nome completo da pessoa.
 * @returns {string} Iniciais em maiúsculo (ex.: "MS").
 */
export function obterIniciais(nome) {
  if (!nome || typeof nome !== 'string') {
    return '?';
  }

  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) {
    return '?';
  }
  if (partes.length === 1) {
    return partes[0].slice(0, 2).toUpperCase();
  }

  const primeira = partes[0][0];
  const ultima = partes[partes.length - 1][0];
  return `${primeira}${ultima}`.toUpperCase();
}

/**
 * Valida o formato básico de um endereço de e-mail.
 *
 * @param {string} email - Endereço de e-mail a validar.
 * @returns {boolean} True se o formato for válido.
 */
export function validarEmail(email) {
  if (!email || typeof email !== 'string') {
    return false;
  }

  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

/**
 * Normaliza um texto removendo acentos e convertendo para minúsculas para buscas.
 *
 * @param {string} texto - Texto original.
 * @returns {string} Texto normalizado.
 */
export function normalizarTextoBusca(texto) {
  if (!texto || typeof texto !== 'string') {
    return '';
  }

  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
