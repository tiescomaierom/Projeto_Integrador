import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { TOKEN_STORAGE_KEY } from '@/services/api-client';
import * as api from '@/services/petcare-api';
import type { LoginResponse, UserProfile } from '@/types/api';

const SLUG_STORAGE_KEY = 'petcare.clinicSlug';
export const DEFAULT_CLINIC_SLUG = 'clinica-demo';

// Sessão do usuário. O token é a prova de login; os papéis só servem à navegação:
// quem decide o acesso de verdade é o backend.
export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY));
  const user = ref<UserProfile | null>(null);
  const clinicSlug = ref<string>(localStorage.getItem(SLUG_STORAGE_KEY) ?? DEFAULT_CLINIC_SLUG);

  const isAuthenticated = computed(() => !!token.value);
  const loginPath = computed(() => `/${clinicSlug.value}/login`);

  const applySession = (response: LoginResponse) => {
    token.value = response.accessToken;
    user.value = response.user;
    localStorage.setItem(TOKEN_STORAGE_KEY, response.accessToken);
    if (response.user.clinic) {
      clinicSlug.value = response.user.clinic.slug;
      localStorage.setItem(SLUG_STORAGE_KEY, response.user.clinic.slug);
    }
  };

  const login = async (slug: string, identifier: string, password: string) => {
    applySession(await api.login(slug, identifier, password));
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    applySession(await api.changePassword(currentPassword, newPassword));
  };

  // Recarrega o perfil (ex.: depois de um F5). Token inválido encerra a sessão.
  const loadUser = async (): Promise<UserProfile | null> => {
    if (!token.value) {
      return null;
    }
    if (!user.value) {
      try {
        user.value = await api.fetchMe();
      } catch {
        logout();
      }
    }
    return user.value;
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const rememberSlug = (slug: string) => {
    clinicSlug.value = slug;
    localStorage.setItem(SLUG_STORAGE_KEY, slug);
  };

  return {
    token,
    user,
    clinicSlug,
    isAuthenticated,
    loginPath,
    login,
    changePassword,
    loadUser,
    logout,
    rememberSlug,
  };
});
