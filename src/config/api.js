const URL_API_PRODUCAO = 'https://consultorio-api-ljy3.onrender.com/api/v1';

function normalizarUrlApi(url) {
  return String(url || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/^(https?):\/(?!\/)/i, '$1://');
}

export const API_BASE_URL = normalizarUrlApi(URL_API_PRODUCAO);
