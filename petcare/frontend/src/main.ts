import '@fontsource-variable/nunito';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { apiClient, getErrorCode, getErrorStatus } from './services/api-client';
import { useAuthStore } from './stores/auth';
import './assets/styles/tokens.css';
import './assets/styles/base.css';

const app = createApp(App).use(createPinia()).use(router);

// Respostas que mudam a navegação, em um lugar só:
// 401 (token vencido ou conta bloqueada) volta ao login;
// 403 PASSWORD_CHANGE_REQUIRED leva à troca de senha.
apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const auth = useAuthStore();
  const isLoginRequest = router.currentRoute.value.name === 'login';
  if (getErrorStatus(error) === 401 && !isLoginRequest) {
    auth.logout();
    void router.push(auth.loginPath);
  } else if (getErrorCode(error) === 'PASSWORD_CHANGE_REQUIRED') {
    void router.push({ name: 'change-password' });
  }
  return Promise.reject(error);
});

app.mount('#app');
