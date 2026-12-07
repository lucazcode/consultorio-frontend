/**
 * Remove todos os caracteres que não sejam dígitos numéricos.
 *
 * @param {string} valor - Texto de entrada.
 * @returns {string} Apenas números.
 */
export function apenasDigitos(valor) {
  if (!valor || typeof valor !== 'string') {
    return '';
  }
  return valor.replace(/\D/g, '');
}

/**
 * Aplica a máscara brasileira de CPF (000.000.000-00).
 *
 * @param {string} valor - Valor digitado.
 * @returns {string} CPF formatado.
 */
export function aplicarMascaraCPF(valor) {
  const digitos = apenasDigitos(valor).slice(0, 11);

  if (digitos.length <= 3) {
    return digitos;
  }
  if (digitos.length <= 6) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  }
  if (digitos.length <= 9) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  }

  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`;
}

/**
 * Aplica a máscara brasileira de telefone celular/fixo: (00) 00000-0000 ou (00) 0000-0000.
 *
 * @param {string} valor - Valor digitado.
 * @returns {string} Telefone formatado.
 */
export function aplicarMascaraTelefone(valor) {
  const digitos = apenasDigitos(valor).slice(0, 11);

  if (digitos.length === 0) {
    return '';
  }
  if (digitos.length <= 2) {
    return `(${digitos}`;
  }
  if (digitos.length <= 6) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }

  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7, 11)}`;
}
