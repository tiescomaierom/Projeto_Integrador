# Decisões do projeto — PetCare

Registro das decisões que mudam escopo, arquitetura ou regras de negócio (`AGENTS.md` §7, item 11). Cada decisão traz contexto, escolha, alternativas descartadas (quando houve) e consequências. Decisões novas entram no fim. Uma decisão substituída é marcada como "Substituída por D-0XX", nunca apagada.

---

## D-001 · Multi-tenant por clínica, identificada por slug na URL
- **Data:** 2026-11-18 · **Status:** Aceita · Rota `/c/:clinicSlug` e Guia público substituídos por D-013
- **Contexto:** orientação do professor para evoluir o PetCare de um sistema focado no tutor para uma arquitetura voltada a clínicas veterinárias, ainda sem cobrança nem planos.
- **Decisão:** cada clínica tem `slug` único e é acessada em `/c/:clinicSlug` (dados públicos e Guia de Cuidados). Isolamento total por `clinic_id`: nenhuma clínica enxerga tutores, pets, registros clínicos ou catálogo de outra.
- **Consequências:** nova tabela `clinics` (total de 13 tabelas); `clinic_id` nas tabelas de tenant; FKs compostas; toda query filtra `clinic_id`; recurso de outra clínica responde `404`; o `clinicId` vem do JWT ou do slug, nunca do cliente.

## D-002 · Três papéis: `user`, `admin` e `dev`
- **Data:** 2026-11-18 · **Status:** Aceita
- **Contexto:** o fluxo passa a ser operado pela clínica, e não mais pelo tutor.
- **Decisão:** `user` (tutor) consulta os próprios pets em somente leitura. `admin` (equipe da clínica) gerencia tutores, pets, registros e o catálogo da própria clínica. `dev` (André e Francesco) administra a plataforma: clínicas, primeiro `admin`, clínica-modelo e `species`.
- **Auto-cadastro removido:** o tutor não se cadastra. O `admin` cria a conta e repassa uma **senha provisória**, mostrada uma única vez, com troca obrigatória no primeiro login. O `dev` faz o mesmo com o primeiro `admin` de cada clínica.
- **Consequências:** `users.role` passa a `dev`/`admin`/`user`; `register` removido; `must_change_password` e o guard `PASSWORD_CHANGE_REQUIRED`; redefinição de senha pelo `admin` (tutores) e pelo `dev` (`admin`s); sem "esqueci minha senha" automático.

## D-003 · Catálogo exclusivo por clínica (incluindo raças e estágios de vida)
- **Data:** 2026-11-18 · **Status:** Aceita
- **Contexto:** o `admin` convive com os médicos-veterinários e é quem conhece o catálogo.
- **Decisão:** `care_products`, `care_protocols`, `food_types`, `breeds` e `life_stages` pertencem a uma clínica (`clinic_id`). O `admin` gerencia o catálogo da própria clínica; o `dev` pode inserir e editar itens de uma clínica específica quando ela pedir. `species` continua global, mantida só pelo `dev`. `source_reference` segue obrigatório e não há cálculo nem exibição de doses.
- **Alternativa descartada:** raças e estágios globais editados pelo `admin`, porque uma edição afetaria todas as clínicas.
- **Consequências:** cache por clínica (`catalog:{clinicId}:{resource}`); o Plano de Cuidados e a ração usam só o catálogo da clínica do pet, sem fallback.

## D-004 · E-mail único por clínica
- **Data:** 2026-11-18 · **Status:** Aceita · `/dev/login` substituído por D-013; login só por e-mail substituído por D-014
- **Contexto:** cada clínica deve controlar o login dos seus usuários.
- **Decisão:** unicidade por `(clinic_scope, email)`, em que `clinic_scope = IFNULL(clinic_id, 0)` é uma coluna gerada, para que o `dev` (sem clínica) também tenha e-mail único. O login recebe `clinicSlug`; o `dev` entra por `/dev/login`.
- **Alternativa descartada:** e-mail único global (mais simples, mas tira da clínica o controle do próprio login).
- **Consequências:** o mesmo e-mail pode existir em clínicas diferentes, como contas independentes; falhas de login respondem um `401` genérico; throttler por IP, e-mail e slug.

## D-005 · O `dev` não acessa dados clínicos e não há auditoria agora
- **Data:** 2026-11-18 · **Status:** Aceita
- **Decisão:** o `dev` não acessa pets nem registros clínicos, só plataforma e catálogo. Não haverá tabela `audit_logs` nesta versão. O "monitoramento" é `GET /api/dev/overview`, com a lista de clínicas, contagens e ativar/desativar.
- **Consequências:** o `dev` não tem rotas de pets, registros, pesos, consultas nem notificações.

## D-006 · Catálogo-base por clínica-modelo, clonado na criação
- **Data:** 2026-11-18 · **Status:** Aceita · Criação da clínica demo pelo painel do `dev` substituída por D-013
- **Contexto:** uma clínica nova não deve começar vazia, e o catálogo continua exclusivo.
- **Decisão:** existe uma clínica-modelo (`is_template = true`, slug `catalogo-base`) com os itens mais comuns, todos com `source_reference`, vindos da planilha de curadoria. `POST /api/dev/clinics` com `cloneBaseCatalog` (padrão `true`) copia o catálogo em uma transação (`CatalogCloneService`). Depois do clone, a clínica é independente.
- **Alternativas descartadas:** tabelas `base_*` separadas (duplicam o DDL) e leitura do catálogo-base em tempo de execução como fallback (quebra o isolamento).
- **Consequências:** o `seed.sql` traz só `species` e a clínica-modelo; a clínica demo é criada pelo painel do `dev`; a clínica-modelo não tem usuários, responde `404` nas rotas públicas e é ignorada pelo job.

## D-007 · `source_reference` obrigatório em `life_stages`
- **Data:** 2026-11-18 · **Status:** Aceita
- **Contexto:** as faixas de idade são dado veterinário (`AGENTS.md` §7, item 7) e agora o `admin` passa a editá-las.
- **Decisão:** `life_stages.source_reference NOT NULL`.

## D-008 · Alerta manual só para o `dev`
- **Data:** 2026-11-18 · **Status:** Aceita
- **Decisão:** `POST /api/dev/alerts/run?asOf=YYYY-MM-DD&clinicId=` (o `clinicId` é opcional; sem ele, roda em todas as clínicas ativas). Substitui `POST /api/admin/alerts/run`. O job diário percorre apenas clínicas ativas e notifica só os tutores.

## D-009 · Cada conta pertence a uma única clínica
- **Data:** 2026-11-18 · **Status:** Aceita
- **Decisão:** `users.clinic_id` é único por conta (nulo só para `dev`). Quem atende em duas clínicas tem duas contas independentes.

## D-010 · Clínica é desativada, nunca excluída
- **Data:** 2026-11-18 · **Status:** Aceita
- **Decisão:** `is_active = false` responde `404` nas rotas públicas e bloqueia o login dos usuários da clínica. FKs para `clinics` usam `ON DELETE RESTRICT`. A strategy JWT confere `users.is_active` e `clinics.is_active` a cada requisição, para o bloqueio valer na hora.

## D-011 · Espécies além de cães e gatos (pets gerais de clínicas urbanas)
- **Data:** 2026-11-25 · **Status:** Aceita
- **Contexto:** clínicas veterinárias urbanas atendem com frequência pequenos mamíferos, aves e quelônios, não apenas cães e gatos.
- **Decisão:** `species` (global, mantida só pelo `dev`) passa a incluir, além de `dog` e `cat`: `rabbit` (coelho), `guinea_pig` (porquinho-da-índia), `hamster`, `chinchilla` (chinchila), `gerbil`, `rat` (rato doméstico/twister), `ferret` (furão), `cockatiel` (calopsita), `budgerigar` (periquito-australiano), `lovebird` (agapornis), `canary` (canário) e `tortoise` (jabuti). Cada animal é uma espécie própria (sem "outros" genérico), para que produtos nunca sejam cruzados entre espécies.
- **Fora do escopo:** animais de produção e de grande porte (bovinos, equinos, caprinos, ovinos, suínos etc.).
- **Alternativa descartada:** uma espécie genérica "outros", porque permitiria recomendar a um animal um produto/protocolo de outro.
- **Consequências:** `size_category` só se aplica a cães (nulo para as demais espécies). O catálogo-base terá raças apenas para cães e gatos. Espécies sem protocolo com fonte ficam sem `care_protocols` e o Plano de Cuidados mostra estado vazio. Curadoria em três planilhas (cães, gatos, pets gerais) — cards 16 e 17.

## D-012 · Modelo de dados aprovado e banco MariaDB 11.4 no alwaysdata
- **Data:** 2026-11-30 · **Status:** Aceita
- **Contexto:** revisão do modelo do `PLANO-MULTITENANT.md` (13 tabelas, colunas, FKs compostas e índices) antes de escrever o `schema.sql` (card 19). Estava em aberto se o banco do alwaysdata suportava o `CHECK` de papel × `clinic_id`, que no MySQL exige 8.0.16 ou superior.
- **Decisão:** o banco do projeto (`andrenicolay_projeto`, host `mysql-andrenicolay.alwaysdata.net`) roda **MariaDB 11.4**, que aplica `CHECK` (desde a 10.2) e suporta coluna gerada `STORED` com `UNIQUE` e FKs compostas. O teste do `CHECK` foi feito no próprio banco e a constraint é aplicada. A regra "`dev` ⇒ `clinic_id` nulo; `admin`/`user` ⇒ não nulo" fica **no banco e também no service**. O modelo do plano foi revisado e aprovado pela dupla.
- **Consequências:** o `schema.sql` (cards 20 a 24) é escrito e testado contra o MariaDB 11.4, usando só recursos compatíveis com MySQL. O Docker Compose continua sem container de banco: a API conecta no alwaysdata, com o driver `mysql2` (compatível com MariaDB). O `AGENTS.md` §2 e §3 passam a citar MariaDB 11.4.

## D-013 · Escopo do MVP reduzido e novas rotas
- **Data:** 2026-12-03 · **Status:** Aceita
- **Contexto:** especificação funcional e UX com os wireframes do MVP (`docs/ESCOPO-MVP.md`).
- **Decisão:** o MVP entrega as telas WF-01, WF-02, WF-05, WF-07, WF-11, WF-12, WF-13, a troca de senha obrigatória e a lista e cadastro de tutores, nas rotas do `AGENTS.md` §1. A apresentação usa uma clínica, criada a partir do catálogo-base. O `dev` opera pela API (Swagger). O wizard de pet atende só cães, com raça opcional quando não houver no catálogo, estágio de vida calculado pela idade e data de nascimento obrigatória.
- **Substitui:** o prefixo `/c/` da D-001 e o `/dev/login` da D-004. Saem a página pública da clínica, o Guia de Cuidados público, as telas de catálogo e todas as telas do `dev`.
- **Consequências:** isolamento por `clinic_id`, três papéis e banco multi-tenant continuam; slugs reservados passam a incluir `tutor`, `clinica`, `trocar-senha` e `assets`; sai o `GET /api/care-guide` e fica o dado público da clínica por slug.

## D-014 · Dados conforme a especificação e login por e-mail ou CPF
- **Data:** 2026-12-03 · **Status:** Aceita
- **Decisão:** tutor com nome, **CPF** e WhatsApp obrigatórios, e-mail opcional, endereço e preferências de notificação. Login por e-mail ou CPF. CPF único por clínica, exibido mascarado e nunca logado. Clínica com logo, nome fantasia, CNPJ, slug, plantão 24h, turnos (seg–sex e sábado), duração do slot e telefone de emergência. Veterinário responsável com nome e CRMV/UF obrigatórios, especialidades e assinatura ou carimbo (PNG).
- **CPF obrigatório:** como o e-mail é opcional, o CPF garante que todo tutor consiga entrar.
- **Substitui:** a coleta mínima (nome e e-mail) e o login só por e-mail da D-004.
- **Consequências:** colunas novas em `users` e `clinics`; `UNIQUE (clinic_scope, cpf)`.

## D-015 · PDF do atendimento e anexo de receita
- **Data:** 2026-12-03 · **Status:** Aceita
- **Decisão:** ao finalizar a consulta, o veterinário descreve o que foi feito; a descrição fica no histórico do pet e o sistema gera um PDF do atendimento. A receita é anexada como PDF e fica guardada no histórico de consultas do pet, onde o tutor pode acessá-la quando precisar. O sistema continua sem calcular, sugerir ou guardar dose como dado: a receita é um documento do veterinário, armazenado e entregue sem leitura do conteúdo. Acesso só do `admin` da clínica e do tutor dono do pet (demais recebem `404`), sem URL pública. O anexo é guardado no banco (`MEDIUMBLOB`), só PDF, com limite de 2 MB, porque os dois integrantes usam o mesmo banco remoto. O PDF do atendimento é gerado sob demanda com biblioteca gratuita.
- **Consequências:** nova tabela `visit_attachments` (total de 14 tabelas); `veterinarian_name` e `UNIQUE (id, clinic_id)` em `vet_visits`.

## D-016 · Notificações enviadas aos tutores
- **Data:** 2026-12-03 · **Status:** Aceita
- **Decisão:** mantidos os alertas de vencimento no painel e as preferências do WF-01. Alertas e resumo da consulta com receita vão por e-mail, via **Resend**, com um e-mail criado só para o projeto. O WhatsApp é enviado **manualmente** pela clínica (botão `wa.me` com a mensagem pronta). O tutor **não edita nada** no próprio perfil (WF-01); as preferências são mantidas pelo `admin`.
- **Consequências:** `notifications` ganha `email_sent_at` e o tipo `document_available`, para o qual `due_on` é opcional. Variáveis `RESEND_API_KEY` e `MAIL_FROM` no `.env`.
- **Alternativas descartadas:** API oficial do WhatsApp (cobra por mensagem) e SMTP de uma conta Gmail.
- **Resend sem domínio próprio:** escolhido para manter o custo zero. O Resend só entrega no e-mail da própria conta; a demonstração usa esse e-mail no tutor de teste.

---

## Fora do escopo (por enquanto)
- Cobrança e planos comerciais.
- Subdomínio por clínica.
- Convite por e-mail e "esqueci minha senha" automático.
- Página pública da clínica, Guia de Cuidados público, telas de catálogo e telas do `dev` (D-013).
- Mesma conta vinculada a várias clínicas.
- Auditoria (`audit_logs`).
- Painel de cuidados atrasados para o `admin`.
- Sincronização do catálogo-base com clínicas existentes e importação do catálogo-base em clínica já criada.
- Animais de produção e de grande porte (D-011).

## Pontos em aberto
- Nenhum no momento (os pontos do MVP foram resolvidos na D-015 e na D-016).
