import { Alert, Platform } from 'react-native';

/**
 * Exibe uma mensagem informativa em todas as plataformas.
 *
 * O `Alert` do React Native Web é um no-op, por isso na web usamos `window.alert`
 * e garantimos que o callback de confirmação sempre execute.
 *
 * @param {string} titulo - Título da mensagem.
 * @param {string} [mensagem=''] - Corpo da mensagem.
 * @param {Function} [onFechar] - Callback executado ao fechar.
 */
export function avisar(titulo, mensagem = '', onFechar) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(mensagem ? `${titulo}\n\n${mensagem}` : titulo);
    }
    if (onFechar) {
      onFechar();
    }
    return;
  }

  Alert.alert(titulo, mensagem, onFechar ? [{ text: 'OK', onPress: onFechar }] : undefined);
}

/**
 * Pede confirmação antes de uma ação destrutiva.
 *
 * @param {Object} opcoes - Configuração do diálogo.
 * @param {string} opcoes.titulo - Título da confirmação.
 * @param {string} [opcoes.mensagem=''] - Detalhe da ação.
 * @param {string} [opcoes.textoConfirmar='Confirmar'] - Rótulo do botão de ação.
 * @param {string} [opcoes.textoCancelar='Cancelar'] - Rótulo do botão de cancelamento.
 * @param {Function} opcoes.onConfirmar - Executado quando o usuário confirma.
 */
export function confirmar({
  titulo,
  mensagem = '',
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  onConfirmar,
}) {
  if (Platform.OS === 'web') {
    const texto = mensagem ? `${titulo}\n\n${mensagem}` : titulo;
    if (typeof window !== 'undefined' && window.confirm(texto)) {
      onConfirmar();
    }
    return;
  }

  Alert.alert(titulo, mensagem, [
    { text: textoCancelar, style: 'cancel' },
    { text: textoConfirmar, style: 'destructive', onPress: onConfirmar },
  ]);
}
