<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import AppShell from '@/components/ui/AppShell.vue';
import { fetchMe } from '@/services/petcare-api';
import type { UserProfile } from '@/types/api';

// WF-01: somente leitura (D-016). Os dados e as preferências são mantidos pela clínica.
const profile = ref<UserProfile | null>(null);
const state = ref<'loading' | 'ready' | 'error'>('loading');

const loadProfile = async () => {
  state.value = 'loading';
  try {
    profile.value = await fetchMe();
    state.value = 'ready';
  } catch {
    state.value = 'error';
  }
};

const yesNo = (value: boolean): string => (value ? '✅ Sim' : '❌ Não');

onMounted(loadProfile);
</script>

<template>
  <AppShell title="Meu perfil" subtitle="Dados cadastrados pela clínica">
    <p v-if="state === 'loading'" class="card" role="status">Carregando perfil…</p>
    <div v-else-if="state === 'error' || !profile" class="card" role="alert">
      <p>⚠️ Não foi possível carregar o perfil.</p>
      <button class="button button--primary" type="button" @click="loadProfile">
        Tentar novamente
      </button>
    </div>

    <template v-else>
      <p class="notice">
        🔒 Para alterar seus dados ou preferências de aviso, fale com a recepção da clínica.
      </p>

      <section class="card">
        <h2 class="section-title">Dados pessoais</h2>
        <dl class="profile">
          <dt>Nome</dt>
          <dd>{{ profile.name }}</dd>
          <dt>CPF</dt>
          <dd>{{ profile.cpf ?? '—' }}</dd>
          <dt>WhatsApp</dt>
          <dd>{{ profile.whatsapp ?? '—' }}</dd>
          <dt>E-mail</dt>
          <dd>{{ profile.email ?? 'Não informado' }}</dd>
          <dt>Endereço</dt>
          <dd>{{ profile.address ?? 'Não informado' }}</dd>
        </dl>
      </section>

      <section class="card">
        <h2 class="section-title">Preferências de aviso</h2>
        <dl class="profile">
          <dt>Lembretes de vacina pelo WhatsApp</dt>
          <dd>{{ yesNo(profile.notifyVaccineWhatsapp) }}</dd>
          <dt>Resumo da consulta por e-mail</dt>
          <dd>{{ yesNo(profile.notifyVisitEmail) }}</dd>
        </dl>
      </section>

      <section class="card profile__security">
        <div>
          <h2 class="section-title">Segurança</h2>
          <p class="muted">A troca da própria senha é a única alteração feita por você.</p>
        </div>
        <RouterLink class="button button--secondary" to="/trocar-senha">🔑 Trocar senha</RouterLink>
      </section>
    </template>
  </AppShell>
</template>

<style scoped>
.profile {
  display: grid;
  gap: var(--space-1) var(--space-4);
  margin: 0;
}

.profile dt {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.profile dd {
  margin: 0 0 var(--space-2);
}

.profile__security {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
  justify-content: space-between;
}

.profile__security .button {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
}

@media (min-width: 40rem) {
  .profile {
    grid-template-columns: 16rem 1fr;
  }

  .profile dd {
    margin: 0;
  }
}
</style>
