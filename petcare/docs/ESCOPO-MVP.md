# PetCare: escopo do MVP (03/12/2026)

Este documento **prevalece** sobre `AGENTS.md`, `ETAPAS.md`, `PLANO-MULTITENANT.md` e o PDF dos professores nos pontos que conflitarem, até que sejam atualizados no repositório.

Base: "Especificação funcional e UX: wireframes MVP". O documento usa o nome "VitaPet Gestão", mas **o nome do projeto continua PetCare**.

## 1. Telas

| Tela | Rota | Perfil |
|---|---|---|
| WF-01 Perfil do tutor | `/tutor/perfil` | user |
| WF-02 Perfil da clínica e veterinário | `/clinica/perfil` | admin |
| WF-05 Login da clínica | `/:clinicSlug/login` | user, admin |
| WF-07 Painel do tutor e histórico do pet | `/tutor/painel` | user |
| WF-11 Tutor com seus pets | `/clinica/tutores/:id` | admin |
| WF-12 Wizard de pet (4 etapas) | `/clinica/tutores/:id/pets/novo` | admin |
| WF-13 Cuidado, pesagem e consulta | `/clinica/pets/:id/registros/novo` | admin |
| Apoio: troca de senha obrigatória | `/trocar-senha` | user, admin |
| Apoio: lista e cadastro de tutores | `/clinica/tutores` | admin |

**Fora do MVP:** página pública da clínica, Guia de Cuidados público, telas de catálogo e todas as telas do dev (inclusive `/dev/login`).

## 2. Decisões

### D-013: escopo reduzido e novas rotas
- Rotas conforme a tabela acima. Substitui o prefixo `/c/` da D-001.
- Slugs reservados passam a incluir `tutor`, `clinica`, `trocar-senha` e `assets`, além dos já definidos.
- A apresentação usa **uma clínica**, criada a partir do catálogo-base. O isolamento por `clinic_id`, os três papéis e o banco multi-tenant **continuam**.
- O dev opera pela API (Swagger). O catálogo vem do clone do catálogo-base.
- Wizard: porte só para cães; raça opcional quando não houver no catálogo; estágio de vida calculado pela idade; data de nascimento obrigatória.

### D-014: dados conforme a especificação
- Tutor: nome*, CPF*, WhatsApp*, e-mail (opcional), endereço, preferências de notificação.
- Login por e-mail **ou** CPF. CPF único por clínica, exibido mascarado e nunca logado. Substitui a coleta mínima (nome e e-mail).
- Clínica: logo, nome fantasia, CNPJ, slug, plantão 24h, turnos (seg–sex e sábado), duração do slot, telefone de emergência.
- Veterinário responsável: nome*, CRMV/UF*, especialidades, assinatura ou carimbo (PNG).

### D-015: PDF do atendimento e anexo de receita
- Ao finalizar a consulta, o veterinário descreve o que foi feito. A descrição fica no histórico do pet e o sistema gera um PDF do atendimento.
- A receita é **anexada** como PDF pelo veterinário na finalização.
- Regra de doses: o sistema continua sem calcular, sugerir ou guardar dose como dado. A receita é um documento do veterinário, armazenado e entregue sem leitura do conteúdo.
- Acesso: `admin` da clínica e tutor dono do pet; qualquer outro recebe `404`. Sem URL pública.
- O anexo fica guardado no histórico de consultas do pet, para o tutor acessar quando precisar.
- Anexo guardado no banco (`MEDIUMBLOB`), só PDF, limite de 2 MB, porque os dois integrantes usam o mesmo banco remoto. PDF do atendimento gerado sob demanda com biblioteca gratuita.

### D-016: notificações enviadas aos tutores
- Mantidos os alertas de vencimento no painel e as preferências do WF-01. O tutor não edita nada no perfil; as preferências são mantidas pela clínica.
- E-mail: alertas e resumo da consulta com receita.
- **WhatsApp:** envio manual pela clínica, por botão `wa.me` com a mensagem pronta, sem gasto com API.
- **E-mail:** via Resend, com um e-mail criado só para o projeto, sem domínio próprio. A demonstração envia só para o e-mail da conta do projeto, usado no tutor de teste.

## 3. Banco (card 25)

| Tabela | Ajuste |
|---|---|
| `users` | `cpf`, `whatsapp`, `address`, `notify_vaccine_whatsapp`, `notify_visit_email`, `crmv`, `crmv_state`, `specialties`, `signature_path`; `email` passa a opcional para tutor; `UNIQUE (clinic_scope, cpf)` |
| `clinics` | `cnpj`, `logo_path`, `is_on_call_24h`, `emergency_phone`, `slot_duration_minutes`, horários de seg–sex e sábado |
| `vet_visits` | `veterinarian_name`; `UNIQUE (id, clinic_id)`; conferir se `reason`/`notes` atendem à descrição do atendimento |
| `visit_attachments` (nova) | `id`, `clinic_id`, `vet_visit_id`, `file_name`, `size_bytes`, `content`, `created_at`; FK composta |
| `notifications` | `email_sent_at`; tipo `document_available`; `due_on` opcional para esse tipo |

## 4. Impacto nas sprints

| Sprint | Mudança |
|---|---|
| 4 | Sai o `GET /api/care-guide`. Fica o dado público da clínica por slug (para o login). Cache só no que as telas internas leem |
| 5 | Login por e-mail ou CPF |
| 6 | Saem guia público e painel de catálogo. Entram WF-05, troca de senha e WF-02 |
| 7 | Lista e cadastro de tutores, WF-11, WF-12, preventivo do WF-13 |
| 8 | Pesagem, consulta, anexo de receita, PDF do atendimento, WF-07 |
| 9 | Envio de e-mail e preferências de notificação |
| 10 | Plano de Cuidados como aba do WF-07 |

## 5. Pedido para o Claude Code

- **O quê:** atualizar `AGENTS.md`, `docs/etapas-e-entregaveis.md` e `docs/decisions.md` (D-013 a D-016, marcando o que substituem).
- **Onde:** branch `docs/11-mvp-scope`, a partir da `develop`.
- **Como:** com base neste documento; apresentar o plano e o diff antes de gravar; não registrar como aceito o que está "pendente de confirmação".
- **Pronto quando:** não restar menção às telas fora do MVP como entrega e o PR for aprovado pela outra pessoa da dupla.
