export const APP_INFO = {
  NAME: 'Acolher',
  SUBTITLE: 'Gestão de Pacientes para Consultório',
};

export const SEXO_OPTIONS = [
  { label: 'Feminino', value: 'FEMININO' },
  { label: 'Masculino', value: 'MASCULINO' },
  { label: 'Outro', value: 'OUTRO' },
];

export const SIM_NAO_OPTIONS = [
  { label: 'Sim', value: 'sim' },
  { label: 'Não', value: 'nao' },
];

export const ESCOLARIDADE_OPTIONS = [
  { label: 'Fundamental incompleto', value: 'FUNDAMENTAL_INCOMPLETO' },
  { label: 'Fundamental completo', value: 'FUNDAMENTAL_COMPLETO' },
  { label: 'Médio incompleto', value: 'MEDIO_INCOMPLETO' },
  { label: 'Médio completo', value: 'MEDIO_COMPLETO' },
  { label: 'Superior incompleto', value: 'SUPERIOR_INCOMPLETO' },
  { label: 'Superior completo', value: 'SUPERIOR_COMPLETO' },
  { label: 'Pós-graduação', value: 'POS_GRADUACAO' },
];

export const PATIENT_DETAIL_TABS = [
  { key: 'ficha', label: 'Ficha' },
  { key: 'prontuario', label: 'Prontuário' },
];

export const MAIORIDADE_ANOS = 18;

/**
 * Converte o valor técnico do enum `Sexo` no rótulo exibido na interface.
 *
 * @param {string} valor - Valor retornado pela API (ex.: `FEMININO`).
 * @returns {string} Rótulo em português ou o próprio valor quando desconhecido.
 */
export function rotuloSexo(valor) {
  return SEXO_OPTIONS.find((opcao) => opcao.value === valor)?.label || valor || '';
}

/**
 * Converte o valor técnico do enum `Escolaridade` no rótulo exibido na interface.
 *
 * @param {string} valor - Valor retornado pela API (ex.: `MEDIO_COMPLETO`).
 * @returns {string} Rótulo em português ou o próprio valor quando desconhecido.
 */
export function rotuloEscolaridade(valor) {
  return ESCOLARIDADE_OPTIONS.find((opcao) => opcao.value === valor)?.label || valor || '';
}
