import { MAIORIDADE_ANOS } from '../constants/options';
import { parseISODateLocal } from './formatadores';

/**
 * Calcula a idade exata em anos e meses a partir de uma data de nascimento ISO.
 *
 * @param {string} dataNascimentoISO - Data de nascimento no formato YYYY-MM-DD.
 * @param {Date} [dataReferencia=new Date()] - Data de referência para o cálculo.
 * @returns {{
 * valido: boolean,
 * anos: number,
 * meses: number,
 * menorDeIdade: boolean,
 * texto: string
 * }} Objeto com detalhes da idade e texto formatado.
 */
export function calcularIdade(dataNascimentoISO, dataReferencia = new Date()) {
  const nascimento = parseISODateLocal(dataNascimentoISO);

  if (!nascimento || nascimento > dataReferencia) {
    return {
      valido: false,
      anos: 0,
      meses: 0,
      menorDeIdade: false,
      texto: '',
    };
  }

  let anos = dataReferencia.getFullYear() - nascimento.getFullYear();
  let meses = dataReferencia.getMonth() - nascimento.getMonth();

  if (dataReferencia.getDate() < nascimento.getDate()) {
    meses -= 1;
  }

  if (meses < 0) {
    anos -= 1;
    meses += 12;
  }

  if (anos < 0) {
    return {
      valido: false,
      anos: 0,
      meses: 0,
      menorDeIdade: false,
      texto: '',
    };
  }

  const textoMeses = `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const textoAnos = `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  const texto = anos < 1 ? textoMeses : `${textoAnos} e ${textoMeses}`;

  return {
    valido: true,
    anos,
    meses,
    menorDeIdade: anos < MAIORIDADE_ANOS,
    texto,
  };
}
