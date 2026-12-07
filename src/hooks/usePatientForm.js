import { useCallback, useMemo, useState } from 'react';
import { calcularIdade } from '../utils/calcularIdade';
import { validarEmail } from '../utils/formatadores';
import { apenasDigitos, aplicarMascaraCPF, aplicarMascaraTelefone } from '../utils/mascaras';
import { validarCPF } from '../utils/validarCPF';

const EMPTY_RESPONSAVEL = {
  nome: '',
  cpf: '',
  rg: '',
  dataNascimento: '',
  endereco: '',
  telefone: '',
  sexo: '',
  email: '',
};

const createInitialValues = (initialPatient) => {
  if (!initialPatient) {
    return {
      nome: '',
      cpf: '',
      rg: '',
      dataNascimento: '',
      endereco: '',
      telefone: '',
      sexo: '',
      email: '',
      passaPorMedico: 'nao',
      detalhesMedico: '',
      tomaMedicacao: 'nao',
      detalhesMedicacao: '',
      escolaridade: '',
      motivoConsulta: '',
      responsavel: { ...EMPTY_RESPONSAVEL },
    };
  }

  return {
    nome: initialPatient.nome || '',
    cpf: aplicarMascaraCPF(initialPatient.cpf || ''),
    rg: initialPatient.rg || '',
    dataNascimento: initialPatient.dataNascimento || '',
    endereco: initialPatient.endereco || '',
    telefone: aplicarMascaraTelefone(initialPatient.telefone || ''),
    sexo: initialPatient.sexo || '',
    email: initialPatient.email || '',
    passaPorMedico: initialPatient.passaPorMedico ? 'sim' : 'nao',
    detalhesMedico: initialPatient.detalhesMedico || '',
    tomaMedicacao: initialPatient.tomaMedicacao ? 'sim' : 'nao',
    detalhesMedicacao: initialPatient.detalhesMedicacao || '',
    escolaridade: initialPatient.escolaridade || '',
    motivoConsulta: initialPatient.motivoConsulta || '',
    responsavel: initialPatient.responsavel
      ? {
          nome: initialPatient.responsavel.nome || '',
          cpf: aplicarMascaraCPF(initialPatient.responsavel.cpf || ''),
          rg: initialPatient.responsavel.rg || '',
          dataNascimento: initialPatient.responsavel.dataNascimento || '',
          endereco: initialPatient.responsavel.endereco || '',
          telefone: aplicarMascaraTelefone(initialPatient.responsavel.telefone || ''),
          sexo: initialPatient.responsavel.sexo || '',
          email: initialPatient.responsavel.email || '',
        }
      : { ...EMPTY_RESPONSAVEL },
  };
};

const validarTelefone = (telefone) => {
  const digitos = apenasDigitos(telefone);
  return digitos.length === 10 || digitos.length === 11;
};

/**
 * Hook customizado que gerencia estado, máscaras, regras de menoridade,
 * validação campo a campo e submissão do formulário de paciente.
 *
 * @param {Object} params - Configurações do formulário.
 * @param {Object|null} [params.initialPatient=null] - Paciente para edição ou null para criação.
 * @param {Function} params.onSubmitSuccess - Callback assíncrono chamado com o payload validado.
 * @returns {Object} Valores, erros, manipuladores e metadados do formulário.
 */
export function usePatientForm({ initialPatient = null, onSubmitSuccess }) {
  const initialSnapshot = useMemo(() => createInitialValues(initialPatient), [initialPatient]);
  const [values, setValues] = useState(initialSnapshot);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const idadePaciente = useMemo(
    () => calcularIdade(values.dataNascimento),
    [values.dataNascimento],
  );

  const idadeResponsavel = useMemo(
    () => calcularIdade(values.responsavel.dataNascimento),
    [values.responsavel.dataNascimento],
  );

  const ehMenorDeIdade = idadePaciente.valido && idadePaciente.menorDeIdade;

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initialSnapshot),
    [values, initialSnapshot],
  );

  const validarCampo = useCallback((fieldPath, currentValues, isMinor) => {
    const isResponsavel = fieldPath.startsWith('responsavel.');
    const fieldName = isResponsavel ? fieldPath.replace('responsavel.', '') : fieldPath;
    const rawValue = isResponsavel
      ? currentValues.responsavel[fieldName]
      : currentValues[fieldName];
    const value = typeof rawValue === 'string' ? rawValue.trim() : rawValue;

    if (isResponsavel && !isMinor) {
      return '';
    }

    switch (fieldName) {
      case 'nome':
        if (!value) {
          return isResponsavel
            ? 'Informe o nome completo do responsável.'
            : 'Informe o nome completo do paciente.';
        }
        if (value.length < 3) {
          return 'O nome deve ter pelo menos 3 caracteres.';
        }
        return '';

      case 'cpf':
        if (!value) {
          return isResponsavel ? 'Informe o CPF do responsável.' : 'Informe o CPF.';
        }
        if (!validarCPF(value)) {
          return 'CPF inválido. Verifique os números informados.';
        }
        return '';

      case 'rg':
        if (isResponsavel && !value) {
          return 'Informe o RG do responsável.';
        }
        return '';

      case 'dataNascimento': {
        if (!value) {
          return isResponsavel
            ? 'Selecione a data de nascimento do responsável.'
            : 'Selecione a data de nascimento.';
        }
        const idadeCalc = calcularIdade(value);
        if (!idadeCalc.valido) {
          return 'Data de nascimento inválida.';
        }
        if (isResponsavel && idadeCalc.menorDeIdade) {
          return 'O responsável precisa ter 18 anos ou mais.';
        }
        return '';
      }

      case 'endereco':
        if (isResponsavel && !value) {
          return 'Informe o endereço do responsável.';
        }
        return '';

      case 'telefone':
        if (!value) {
          return isResponsavel ? 'Informe o telefone do responsável.' : 'Informe o telefone.';
        }
        if (!validarTelefone(value)) {
          return 'Telefone inválido. Use DDD + número.';
        }
        return '';

      case 'sexo':
        if (!value) {
          return isResponsavel ? 'Selecione o sexo do responsável.' : 'Selecione o sexo.';
        }
        return '';

      case 'email':
        if (isResponsavel && !value) {
          return 'Informe o e-mail do responsável.';
        }
        if (value && !validarEmail(value)) {
          return 'Informe um endereço de e-mail válido.';
        }
        return '';

      case 'detalhesMedicacao':
        if (currentValues.tomaMedicacao === 'sim' && !value) {
          return 'Informe qual(is) medicação(ões) o paciente utiliza.';
        }
        return '';

      case 'escolaridade':
        if (!value) {
          return 'Selecione a escolaridade.';
        }
        return '';

      case 'motivoConsulta':
        if (!value) {
          return 'Descreva o motivo da consulta.';
        }
        return '';

      default:
        return '';
    }
  }, []);

  const setFieldValue = useCallback((fieldPath, rawValue) => {
    let formattedValue = rawValue;

    if (fieldPath === 'cpf' || fieldPath === 'responsavel.cpf') {
      formattedValue = aplicarMascaraCPF(rawValue);
    } else if (fieldPath === 'telefone' || fieldPath === 'responsavel.telefone') {
      formattedValue = aplicarMascaraTelefone(rawValue);
    }

    setValues((prev) => {
      if (fieldPath.startsWith('responsavel.')) {
        const subKey = fieldPath.replace('responsavel.', '');
        return {
          ...prev,
          responsavel: {
            ...prev.responsavel,
            [subKey]: formattedValue,
          },
        };
      }

      const next = { ...prev, [fieldPath]: formattedValue };
      if (fieldPath === 'passaPorMedico' && formattedValue === 'nao') {
        next.detalhesMedico = '';
      }
      if (fieldPath === 'tomaMedicacao' && formattedValue === 'nao') {
        next.detalhesMedicacao = '';
      }
      return next;
    });

    setErrors((prev) => {
      if (!prev[fieldPath]) {
        return prev;
      }
      const nextErrors = { ...prev };
      delete nextErrors[fieldPath];
      return nextErrors;
    });
  }, []);

  const handleFieldBlur = useCallback(
    (fieldPath) => {
      const errorMsg = validarCampo(fieldPath, values, ehMenorDeIdade);
      setErrors((prev) => {
        if (!errorMsg) {
          if (!prev[fieldPath]) {
            return prev;
          }
          const copy = { ...prev };
          delete copy[fieldPath];
          return copy;
        }
        return { ...prev, [fieldPath]: errorMsg };
      });
    },
    [ehMenorDeIdade, validarCampo, values],
  );

  const validarFormularioCompleto = useCallback(() => {
    const camposPaciente = [
      'nome',
      'cpf',
      'dataNascimento',
      'telefone',
      'sexo',
      'email',
      'detalhesMedicacao',
      'escolaridade',
      'motivoConsulta',
    ];

    const camposResponsavel = ehMenorDeIdade
      ? [
          'responsavel.nome',
          'responsavel.cpf',
          'responsavel.rg',
          'responsavel.dataNascimento',
          'responsavel.endereco',
          'responsavel.telefone',
          'responsavel.sexo',
          'responsavel.email',
        ]
      : [];

    const novosErros = {};
    [...camposPaciente, ...camposResponsavel].forEach((campo) => {
      const mensagem = validarCampo(campo, values, ehMenorDeIdade);
      if (mensagem) {
        novosErros[campo] = mensagem;
      }
    });

    setErrors(novosErros);
    return Object.keys(novosErros).length === 0;
  }, [ehMenorDeIdade, validarCampo, values]);

  const handleSubmit = useCallback(async () => {
    const isValid = validarFormularioCompleto();
    if (!isValid) {
      return false;
    }

    const payload = {
      nome: values.nome.trim(),
      cpf: apenasDigitos(values.cpf),
      rg: values.rg.trim(),
      dataNascimento: values.dataNascimento,
      endereco: values.endereco.trim(),
      telefone: apenasDigitos(values.telefone),
      sexo: values.sexo,
      email: values.email.trim(),
      passaPorMedico: values.passaPorMedico === 'sim',
      detalhesMedico: values.passaPorMedico === 'sim' ? values.detalhesMedico.trim() : '',
      tomaMedicacao: values.tomaMedicacao === 'sim',
      detalhesMedicacao: values.tomaMedicacao === 'sim' ? values.detalhesMedicacao.trim() : '',
      escolaridade: values.escolaridade,
      motivoConsulta: values.motivoConsulta.trim(),
      responsavel: ehMenorDeIdade
        ? {
            nome: values.responsavel.nome.trim(),
            cpf: apenasDigitos(values.responsavel.cpf),
            rg: values.responsavel.rg.trim(),
            dataNascimento: values.responsavel.dataNascimento,
            endereco: values.responsavel.endereco.trim(),
            telefone: apenasDigitos(values.responsavel.telefone),
            sexo: values.responsavel.sexo,
            email: values.responsavel.email.trim(),
          }
        : null,
      versao: initialPatient?.versao ?? null,
    };

    setSubmitting(true);
    try {
      await onSubmitSuccess(payload);
      return true;
    } finally {
      setSubmitting(false);
    }
  }, [ehMenorDeIdade, initialPatient, onSubmitSuccess, validarFormularioCompleto, values]);

  return {
    values,
    errors,
    submitting,
    idadePaciente,
    idadeResponsavel,
    ehMenorDeIdade,
    hasUnsavedChanges,
    setFieldValue,
    handleFieldBlur,
    handleSubmit,
  };
}
