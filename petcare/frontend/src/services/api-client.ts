import axios, { isAxiosError } from 'axios';

export const TOKEN_STORAGE_KEY = 'petcare.token';

// O navegador chama a API direto (não o container): http://localhost:8080 por padrão
export const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'http://localhost:8080'}/api`,
  timeout: 20000,
});

// Envia o token salvo em toda requisição
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface ApiErrorBody {
  message?: string | string[];
  code?: string;
}

export const getErrorCode = (error: unknown): string | undefined =>
  isAxiosError<ApiErrorBody>(error) ? error.response?.data?.code : undefined;

export const getErrorStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;

// Mensagem em português para exibir ao usuário
export const getErrorMessage = (
  error: unknown,
  fallback = 'Algo deu errado. Tente novamente.',
): string => {
  if (!isAxiosError<ApiErrorBody>(error)) {
    return fallback;
  }
  if (!error.response) {
    return 'Não foi possível falar com o servidor. Verifique se a API está no ar.';
  }
  if (error.response.status === 413) {
    return 'Arquivo grande demais (máximo de 2 MB).';
  }
  const message = error.response.data?.message;
  if (Array.isArray(message)) {
    return message.join(' ');
  }
  return message ?? fallback;
};
