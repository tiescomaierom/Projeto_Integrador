<template>
  <main class="not-found">
    <section class="card not-found__card">
      <h1>Página não encontrada</h1>
      <p>Confira o endereço de acesso informado pela sua clínica.</p>
    </section>
  </main>
</template>

<style scoped>
.not-found {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: var(--space-4);
}

.not-found__card {
  text-align: center;
}
</style>
