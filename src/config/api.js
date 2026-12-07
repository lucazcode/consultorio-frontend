import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 8080;
const API_PATH = '/api/v1';

/**
 * Extrai o host do servidor Metro (Expo) para permitir que um aparelho físico
 * acesse a API rodando na mesma máquina de desenvolvimento.
 *
 * @returns {string} Host sem a porta, ou string vazia.
 */
function extrairHostDoMetro() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    '';

  return String(hostUri).split(':')[0];
}

/**
 * Resolve a URL base da API.
 *
 * Ordem de prioridade:
 * 1. `EXPO_PUBLIC_API_URL` (definida em `.env`), útil para apontar para outro host;
 * 2. Host do Metro, quando não for localhost (aparelho físico na mesma rede);
 * 3. `10.0.2.2` no emulador Android (alias do host);
 * 4. `localhost` nos demais casos (web e simulador iOS).
 *
 * @returns {string} URL base terminando em `/api/v1`.
 */
const URL_PADRAO_API = 'https://consultorio-api-ljy3.onrender.com/api/v1';

function normalizarUrlApi(url) {
  let limpa = String(url || '').trim().replace(/\/+$/, '');
  limpa = limpa.replace(/^(https?):\/(?!\/)/i, '$1://');
  return limpa;
}

function resolverBaseUrl() {
  const override = process.env.EXPO_PUBLIC_API_URL;
  if (override && String(override).trim()) {
    const normalizada = normalizarUrlApi(override);
    if (/^https?:\/\/.+/i.test(normalizada)) {
      return normalizada;
    }
  }

  const host = extrairHostDoMetro();
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${API_PORT}${API_PATH}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}${API_PATH}`;
  }

  return `http://localhost:${API_PORT}${API_PATH}`;
}

export const API_BASE_URL = resolverBaseUrl();
