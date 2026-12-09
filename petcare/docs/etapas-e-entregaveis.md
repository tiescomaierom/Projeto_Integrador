# PetCare: etapas e entregáveis por sprint

Escopo do MVP em `ESCOPO-MVP.md`. Cada etapa corresponde a uma sprint (Trello). Branches no padrão `tipo/card-descrição`, e todo PR é revisado pela outra pessoa da dupla.

## Sprint 1 · 16–22/nov · Base do projeto e acordos da dupla

**Tarefas**

- Criar repositório público, branch `develop` e proteção da `main` (PR + 1 aprovação); adicionar o colaborador.
- Montar o Trello (listas, etiquetas, Sprint 1).
- Configurar ESLint + Prettier.
- Escrever `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`), README inicial e `docs/decisions.md`.
- Validar Node e Docker nas duas máquinas.

**Entregáveis**

- Repositório configurado, com `pull_request_template.md`.
- Um PR aprovado por cada integrante.
- `node --version` e `docker --version` funcionando.

**Branches:** `chore/1-project-setup`, `docs/2-agents-and-team-agreements`

## Sprint 2 · 23–29/nov · Fluxo de telas, identidade visual e curadoria do catálogo

**Tarefas**

- Desenhar no Excalidraw os fluxos de login, tutor e admin.
- Definir paleta, tipografia e `tokens.css`.
- Fazer wireframes: painel, perfil do pet e formulário de cuidado.
- Montar a planilha de curadoria do catálogo com fonte em cada item (um cura cães, o outro gatos, e trocam para revisar).

**Entregáveis**

- `docs/navigation-flow.excalidraw` e `.png`.
- `tokens.css`.
- Planilha do catálogo com `source_reference` em todos os itens.

**Branches:** `docs/6-navigation-flow-and-visual-identity`, `docs/7-catalog-curation`

## Sprint 3 · 30/nov–6/dez · Banco de dados e seed

**Tarefas**

- Escrever `schema.sql` (13 tabelas, FKs compostas por `clinic_id`, índices, `UNIQUE` em `notifications.dedupe_key` e em `users (clinic_scope, email)`). Parte 1 (plataforma, usuários/pets e catálogo: 9 tabelas) no card 20; parte 2 (domínio clínico e índices) no card 21.
- Ajustar o esquema ao MVP no card 25: colunas novas em `users`, `clinics`, `vet_visits` e `notifications`, e a tabela `visit_attachments` (14 tabelas).
- Criar seed TypeORM para as 14 espécies documentadas e a clínica-modelo `catalogo-base`, sem usuários.
- Completar raças e estágios de vida em migration TypeORM quando a planilha consolidada do Card 18 estiver disponível; cada estágio deve ter `source_reference`.
- Aplicar as migrations TypeORM pelo terminal do VS Code e exportar o diagrama ER.

**Entregáveis**

- Migration inicial TypeORM, seed-base TypeORM e `database/schema.sql` como snapshot de referência.
- `docs/er-diagram.png`.
- Banco recriável do zero por migrations TypeORM.

**Branches:** `feature/9-database-schema`, `feature/10-catalog-seed`

## Sprint 4 · 7–13/dez · API base e catálogo

**Tarefas**

- Criar o NestJS com TypeORM e MariaDB 11.4 (driver `mysql2`), e o `ConfigModule` com validação do `.env`.
- Criar os módulos `species`, `breeds`, `life-stages`, `care-products`, `care-protocols` e `food-types`.
- Implementar o dado público da clínica por slug (para o login), com `Cache-Control`/`ETag`, o Swagger em `/api/docs` e o cache em memória só no que as telas internas leem.
- Criar o Dockerfile da API, o `compose.yaml` com `TZ=America/Sao_Paulo` e o `Api.http`.

**Entregáveis**

- API no ar via `docker compose up --build`.
- Dado público da clínica por slug.
- Swagger acessível.

**Branch:** `feature/12-api-base-and-catalog`

## Sprint 5 · 14–20/dez · Login, papéis e API admin

**Tarefas**

- Implementar `login` (e-mail ou CPF), `me` e `change-password`, com JWT HS256 (1h) e bcrypt.
- Implementar `RolesGuard`, `npm run create-dev`, `helmet`, `throttler` e `ValidationPipe`.
- Fazer o CRUD admin de produtos, protocolos, tipos de ração, raças e estágios, com invalidação do cache, e `GET /api/admin/users`.

**Entregáveis**

- Autenticação e autorização funcionando.
- Sem token a rota responde 401; token de `user` na rota admin responde 403.

**Branches:** `feature/15-auth-and-roles`, `feature/16-admin-catalog-crud`

## Sprint 6 · 21/dez–3/jan · Frontend base, login e perfil da clínica (2 semanas, ritmo leve)

**Tarefas**

- Criar o Vue 3 + TS com router, Pinia e `api-client.ts`.
- Fazer layout responsivo e guards de rota.
- Fazer o login da clínica (WF-05), a troca de senha obrigatória e o perfil da clínica e veterinário (WF-02).
- Criar o Dockerfile do `web` (nginx) e adicionar o `web` ao `compose.yaml`.

**Entregáveis**

- `localhost:3000` com o login da clínica funcionando.
- `user` sem acesso a `/clinica`.
- Telas funcionando no modo responsivo.

**Branches:** `feature/18-frontend-base-and-auth`, `feature/19-clinic-profile-screens`

## Sprint 7 · 4–10/jan · Tutores, pets e registros de cuidado

**Tarefas**

- Fazer o CRUD de pets com verificação de posse (404 para pet de outro tutor).
- Fazer a API de `care_records` com sugestão de `next_due_on` (`next-due-suggestion`).
- Fazer a lista e o cadastro de tutores, o tutor com seus pets (WF-11), o wizard de pet (WF-12) e o preventivo do WF-13.
- Validar datas (sem datas futuras).

**Entregáveis**

- Tutor B não acessa o pet do tutor A.
- Registrar a dose 1 sugere a data da dose 2.

**Branches:** `feature/21-pets-crud`, `feature/22-care-records`

## Sprint 8 · 11–17/jan · Consulta, peso e painel do tutor

**Tarefas**

- Fazer o endpoint `GET /api/pets/:id/timeline`, que reúne cuidados, pesos e consultas por data.
- Fazer as APIs de `weights` e `vet-visits`.
- Fazer a pesagem e a consulta (WF-13), o anexo de receita e o PDF do atendimento.
- Fazer o painel do tutor (WF-07), com o gráfico de peso (Chart.js), as abas do pet e a variação desde a última pesagem.

**Entregáveis**

- Linha do tempo clínica.
- Gráfico com pelo menos 3 pesagens.
- Validação de peso (0,05 a 150 kg).
- PDF do atendimento e receita acessíveis só ao `admin` da clínica e ao tutor dono do pet (demais recebem 404).

**Branch:** `feature/24-timeline-and-weights`

## Sprint 9 · 18–24/jan · Alertas e notificações

**Tarefas**

- Criar o `ClockService` e `date-rules.ts` com testes Jest (7 casos obrigatórios).
- Criar o job diário com `@nestjs/schedule`: 7 dias antes, 1 dia antes, no dia e atrasado, com `dedupe_key` única.
- Fazer a API de notificações (`list`, `unread-count`, `read`, `read-all`).
- Fazer o sino com contador e a lista no painel, e `POST /api/dev/alerts/run?asOf=` (pela API).
- Fazer o envio de e-mail (Resend), o botão `wa.me` de envio manual e as preferências de notificação (editadas pelo `admin`).

**Entregáveis**

- Simular uma data adiantada gera os alertas corretos.
- Rodar o job duas vezes não duplica notificações.
- Testes de data passando.
- E-mail enviado conforme a preferência do tutor.

**Branches:** `feature/26-date-rules-and-alert-job`, `feature/27-notifications-panel`

## Sprint 10 · 25–31/jan · Plano de Cuidados e recomendações

**Tarefas**

- Implementar o `CarePlanService`: status por protocolo (`not_yet_eligible`, `pending`, `up_to_date`, `due_soon`, `due_today`, `overdue`), próxima data e ordenação.
- Implementar a recomendação de ração por pontuação.
- Fazer `GET /api/pets/:id/care-plan` e a aba “Plano de Cuidados” no WF-07, com o aviso informativo.
- Escrever os testes unitários.

**Entregáveis**

- O plano muda ao alterar a data de nascimento do pet.
- Testes passando.
- `release/1.0.0` aberta como PR para a `main`.

**Branches:** `feature/29-care-plan-engine`, `feature/30-care-plan-screen`, `release/1.0.0`

## Semana de folga · 1–7/fev · Acabamento e entrega

**Tarefas**

- Fazer ajustes de UX e acessibilidade, e revisar a responsividade.
- Completar o README (como rodar e onde a IA foi usada).
- Revisar o projeto (segurança, SQL sem parâmetro, nomenclatura) e conferir o ESLint.
- Testar `docker compose up --build` numa pasta recém-clonada.
- Ensaiar a apresentação e tirar prints finais do Trello.

**Entregáveis**

- Checklist de entrega completo.
- `.env` fora do Git.
- `docs/` com o fluxo de navegação e o diagrama ER.
