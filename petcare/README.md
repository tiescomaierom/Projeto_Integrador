# PetCare — Sistema de Gestão de Saúde e Vacinas para Pets

Aplicação web (SPA + API REST) desenvolvida como Projeto Integrador por **André Augusto Nicolay** e **Francesco Antonio Maieron**.

---

## Fluxo de Trabalho (Gitflow)

O repositório segue o modelo **Gitflow** para organização das entregas por sprint:

* **`main`**: Branch principal com o código estável. **Commits diretos são bloqueados**; alterações entram exclusivamente via Pull Request (PR) aprovado pelo outro integrante da dupla.
* **`develop`**: Branch de integração contínua onde as features da sprint atual são reunidas e testadas antes de irem para a `main`.
* **`feature/*`**: Desenvolvimento de novas funcionalidades e tarefas da sprint. Criada a partir da `develop` e mesclada de volta na `develop`.
* **`release/*`**: Preparação de versão para entrega/apresentação, destinada apenas a ajustes finais e correções de bugs da release.
* **`hotfix/*`**: Correções críticas encontradas na `main`, mescladas posteriormente na `main` e na `develop`.

### Nomenclatura de Branches
Todas as branches de trabalho devem seguir o padrão `tipo/card-descrição` (sem espaços e em minúsculas):
* `feature/card-01-estrutura-repositorio`
* `feature/card-15-auth-jwt`
* `fix/card-22-calculo-proxima-dose`

---

## Padrão de Commits (Conventional Commits)

Utilizamos o padrão **Conventional Commits** com mensagens claras e objetivas:

**Formato:** `<tipo>(<escopo opcional>): <descrição curta>`

| Prefixo | Quando usar | Exemplo |
| :--- | :--- | :--- |
| `feat` | Nova funcionalidade | `feat(pets): add endpoint to register pet weight` |
| `fix` | Correção de bug | `fix(dates): handle leap year on vaccine booster calculation` |
| `docs` | Documentação (`README`, `AGENTS.md`, diagramas) | `docs(readme): add gitflow and commit guidelines` |
| `style` | Formatação, ESLint, Prettier (sem alterar lógica) | `style(web): apply prettier formatting rules` |
| `refactor` | Refatoração de código sem mudar comportamento | `refactor(api): extract care plan rules to pure function` |
| `test` | Criação ou ajuste de testes unitários (Jest) | `test(care-plan): add unit tests for puppy vaccine schedule` |
| `chore` | Configurações, Docker, dependências e build | `chore(docker): configure api and web containers` |

---

## Regras de Pull Request e Revisão

1. Abra um PR vinculando o card correspondente do Trello.
2. Verifique se o **ESLint**, o **Prettier** e os **testes unitários (Jest)** estão passando antes de solicitar revisão.
3. O merge na `develop` ou na `main` só ocorre após revisão e aprovação do outro integrante da dupla.

---

## Registro de Uso de IA

Conforme diretrizes do projeto, ferramentas de IA (Claude Code / Claude Chat) são utilizadas como apoio ao desenvolvimento seguindo as regras definidas em `AGENTS.md`. Todo código gerado passa por revisão e testes manuais da dupla.

* **Etapa 1 (Base do projeto):** Apoio na estruturação da documentação inicial (`README.md` e `AGENTS.md`).
* *(Atualizar este tópico a cada etapa concluída)*

---

## Alterações do banco com TypeORM

O modelo das tabelas fica em `backend/src/database/entities/` e cada mudança de esquema ou seed deve ser versionada em uma migration TypeORM. A configuração mantém `synchronize: false`; iniciar a API não altera o banco. O próprio banco MariaDB precisa existir; as migrations iniciais criam as tabelas e carregam as espécies e a clínica-modelo em um banco vazio.

Com o banco MariaDB já criado e as variáveis de conexão disponíveis no `.env`, use o terminal integrado do VS Code:

```powershell
cd backend
npm.cmd run migration:show
npm.cmd run migration:run
```

Para mudanças futuras, edite as entidades e gere uma migration para revisar antes de aplicar:

```powershell
npm.cmd run migration:generate -- src/database/migrations/nome-da-alteracao
npm.cmd run migration:run
```

Para reverter somente a última migration:

```powershell
npm.cmd run migration:revert
```

O banco precisa existir e estar selecionado nas variáveis de conexão; as migrations criam e atualizam as tabelas, sem exigir execução manual do `schema.sql` no DBeaver. Se ele já tiver tabelas criadas manualmente e ainda não tiver histórico TypeORM, não aplique a migration inicial antes de preparar uma baseline/atualização para esse estado.

As migrations de seed carregam as 14 espécies e a clínica-modelo, além do catálogo curado a partir das planilhas dos Cards 18 e 23. Somente linhas aprovadas (`status = ok`) são importadas; registros pendentes são ignorados. Produtos mantêm `source_reference` opcional para compatibilidade com cadastros manuais, e o seed preenche a referência em todos os produtos importados. O alimento canino genérico para adultos é associado aos quatro estágios adultos por porte.

**Atenção:** reverter a migration inicial remove as 14 tabelas. Confira sempre a migration e o banco selecionado antes de aplicar ou reverter.

## Como rodar com Docker

1. Copie `.env.example` para `.env` e preencha os valores (o `.env` nunca vai para o Git).
2. Suba tudo: `docker compose up --build`.
   - Site: http://localhost:3000 · API: http://localhost:8080 · Swagger: http://localhost:8080/api/docs
3. Na primeira vez (ou quando houver migration nova), com os containers de pé, em outro terminal:

```
docker compose exec api npm run migration:run:dist
docker compose exec api npm run create-dev:dist
```

4. No Swagger: faça login do dev em `POST /api/auth/login` (sem `clinicSlug`, com `DEV_EMAIL` e `DEV_PASSWORD`), clique em **Authorize**, crie a clínica (`POST /api/dev/clinics`) e o admin (`POST /api/dev/clinics/{id}/admins`, que devolve a senha provisória uma vez).
5. Entre em `http://localhost:3000/<slug-da-clinica>/login`.

Para a demonstração dos alertas: `POST /api/dev/alerts/run?asOf=AAAA-MM-DD` (só o dev; rodar duas vezes não duplica).
As assinaturas enviadas ficam no volume `petcare-uploads`. Alterou o código? Rode `docker compose up --build` de novo.
