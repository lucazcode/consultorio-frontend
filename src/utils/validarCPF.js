import { apenasDigitos } from './mascaras';

const TAMANHO_CPF = 11;

/**
 * Valida um número de CPF brasileiro verificando comprimento,
 * sequência repetida e ambos os dígitos verificadores.
 *
 * @param {string} cpf - CPF com ou sem máscara.
 * @returns {boolean} True se o CPF for matematicamente válido.
 */
export function validarCPF(cpf) {
  const limpo = apenasDigitos(cpf);

  if (limpo.length !== TAMANHO_CPF) {
    return false;
  }

  if (/^(\d)\1{10}$/.test(limpo)) {
    return false;
  }

  let soma = 0;
  for (let i = 0; i < 9; i += 1) {
    soma += Number(limpo.charAt(i)) * (10 - i);
  }

  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) {
    resto = 0;
  }
  if (resto !== Number(limpo.charAt(9))) {
    return false;
  }

  soma = 0;
  for (let i = 0; i < 10; i += 1) {
    soma += Number(limpo.charAt(i)) * (11 - i);
  }

  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) {
    resto = 0;
  }

  return resto === Number(limpo.charAt(10));
}
