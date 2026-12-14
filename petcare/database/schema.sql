-- =============================================================================
-- PetCare · snapshot de referência do schema do MVP (14 tabelas)
--
-- Banco alvo: MariaDB 11.4 (alwaysdata, D-012). Funciona também no MySQL >= 8.0.16.
-- Fonte de execução: migrations em backend/src/database/migrations/.
-- Use npm run migration:run no diretório backend; não execute este snapshot
-- manualmente no DBeaver.
--
-- Isolamento entre clínicas no banco:
--   * toda tabela de tenant tem clinic_id;
--   * UNIQUE (id, clinic_id) nas tabelas "pai" e FKs compostas (x_id, clinic_id)
--     nas tabelas "filha": o banco recusa vínculos entre clínicas diferentes.
-- Regras de conteúdo: nenhuma coluna de dose de medicamento; source_reference é
-- obrigatório em life_stages, care_protocols e food_types, e opcional em
-- care_products. dose_number
-- em care_records identifica a aplicação da série, não uma quantidade de medicamento.
-- =============================================================================

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- PLATAFORMA
-- -----------------------------------------------------------------------------

CREATE TABLE clinics (
  id           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(60)   NOT NULL,                -- kebab-case, imutável
  name         VARCHAR(120)  NOT NULL,
  description  VARCHAR(500)  NULL,
  cnpj         CHAR(14)      NULL,
  logo_path    VARCHAR(255)  NULL,
  phone        VARCHAR(30)   NULL,
  emergency_phone VARCHAR(30) NULL,
  email        VARCHAR(160)  NULL,
  address_line VARCHAR(160)  NULL,
  city         VARCHAR(80)   NULL,
  state        CHAR(2)       NULL,
  is_on_call_24h TINYINT(1)  NOT NULL DEFAULT 0,
  slot_duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  weekdays_open_at  TIME    NULL,
  weekdays_close_at TIME    NULL,
  saturday_open_at  TIME    NULL,
  saturday_close_at TIME    NULL,
  is_template  TINYINT(1)    NOT NULL DEFAULT 0,      -- clínica-modelo (catalogo-base)
  is_active    TINYINT(1)    NOT NULL DEFAULT 1,      -- clínica nunca é excluída
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clinics_slug (slug),
  UNIQUE KEY uq_clinics_cnpj (cnpj)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Global (sem clinic_id): mantida só pelo dev.
CREATE TABLE species (
  id   TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(20)      NOT NULL,                     -- 'dog', 'cat', 'rabbit'... (D-011)
  name VARCHAR(40)      NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_species_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- USUÁRIOS E PETS
-- -----------------------------------------------------------------------------

CREATE TABLE users (
  id                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id             INT UNSIGNED NULL,            -- nulo só para o dev
  name                  VARCHAR(120) NOT NULL,
  email                 VARCHAR(160) NULL,
  cpf                   CHAR(11)     NULL,            -- armazenado sem pontuação
  whatsapp              VARCHAR(30)  NULL,
  address               VARCHAR(255) NULL,
  notify_vaccine_whatsapp TINYINT(1) NOT NULL DEFAULT 0,
  notify_visit_email    TINYINT(1)   NOT NULL DEFAULT 0,
  crmv                  VARCHAR(30)  NULL,
  crmv_state            CHAR(2)      NULL,
  specialties           VARCHAR(500) NULL,
  signature_path        VARCHAR(255) NULL,
  -- 0 quando clinic_id é nulo: faz o e-mail do dev também ser único
  -- (UNIQUE com NULL permitiria duplicatas).
  clinic_scope          INT UNSIGNED GENERATED ALWAYS AS (IFNULL(clinic_id, 0)) STORED,
  password_hash         VARCHAR(100) NOT NULL,        -- bcrypt; nunca sai em resposta
  role                  ENUM('dev', 'admin', 'user') NOT NULL,
  must_change_password  TINYINT(1)   NOT NULL DEFAULT 1,
  password_changed_at   DATETIME     NULL,
  is_active             TINYINT(1)   NOT NULL DEFAULT 1,
  created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_clinic_scope_email (clinic_scope, email),   -- e-mail único por clínica
  UNIQUE KEY uq_users_clinic_scope_cpf (clinic_scope, cpf),       -- CPF único por clínica
  UNIQUE KEY uq_users_id_clinic (id, clinic_id),                  -- alvo das FKs compostas
  KEY idx_users_clinic_role (clinic_id, role),
  CONSTRAINT fk_users_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  -- dev => sem clínica; admin/user => com clínica
  CONSTRAINT ck_users_role_clinic CHECK (
    (role = 'dev' AND clinic_id IS NULL)
    OR (role IN ('admin', 'user') AND clinic_id IS NOT NULL)
  ),
  CONSTRAINT ck_users_tutor_cpf CHECK (role <> 'user' OR cpf IS NOT NULL),
  CONSTRAINT ck_users_staff_email CHECK (role = 'user' OR email IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- CATÁLOGO (exclusivo de cada clínica; species é global)
-- -----------------------------------------------------------------------------

CREATE TABLE breeds (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id     INT UNSIGNED NOT NULL,
  species_id    TINYINT UNSIGNED NOT NULL,
  name          VARCHAR(80)  NOT NULL,
  size_category ENUM('small', 'medium', 'large', 'giant') NULL,   -- só cães (D-011)
  PRIMARY KEY (id),
  UNIQUE KEY uq_breeds_id_clinic (id, clinic_id),
  KEY idx_breeds_clinic_species (clinic_id, species_id),
  CONSTRAINT fk_breeds_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_breeds_species
    FOREIGN KEY (species_id) REFERENCES species (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE life_stages (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id        INT UNSIGNED NOT NULL,
  species_id       TINYINT UNSIGNED NOT NULL,
  size_category    ENUM('small', 'medium', 'large', 'giant') NULL,  -- nulo = qualquer porte
  name             VARCHAR(80)  NOT NULL,
  min_age_months   SMALLINT UNSIGNED NOT NULL,
  max_age_months   SMALLINT UNSIGNED NULL,                          -- nulo = sem limite superior
  source_reference VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_life_stages_id_clinic (id, clinic_id),
  KEY idx_life_stages_clinic_species (clinic_id, species_id),
  CONSTRAINT fk_life_stages_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_life_stages_species
    FOREIGN KEY (species_id) REFERENCES species (id) ON DELETE RESTRICT,
  CONSTRAINT ck_life_stages_age_range CHECK (
    max_age_months IS NULL OR max_age_months >= min_age_months
  ),
  CONSTRAINT ck_life_stages_source CHECK (CHAR_LENGTH(TRIM(source_reference)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE care_products (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id   INT UNSIGNED NOT NULL,
  type        ENUM('vaccine', 'dewormer', 'flea_tick', 'medication') NOT NULL,
  name        VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  source_reference VARCHAR(500) NULL,
  notes       VARCHAR(500) NULL,
  is_active   TINYINT(1)   NOT NULL DEFAULT 1,        -- em uso é desativado, nunca removido
  PRIMARY KEY (id),
  UNIQUE KEY uq_care_products_id_clinic (id, clinic_id),
  UNIQUE KEY uq_care_products_clinic_type_name (clinic_id, type, name),
  KEY idx_care_products_clinic_type_active (clinic_id, type, is_active),
  CONSTRAINT fk_care_products_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE care_protocols (
  id                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id             INT UNSIGNED NOT NULL,
  product_id            INT UNSIGNED NOT NULL,
  species_id            TINYINT UNSIGNED NOT NULL,
  min_age_days          SMALLINT UNSIGNED NOT NULL,
  max_age_days          SMALLINT UNSIGNED NULL,                  -- nulo = sem limite superior
  is_core               TINYINT(1)   NOT NULL DEFAULT 0,
  series_doses          TINYINT UNSIGNED NOT NULL DEFAULT 1,     -- nº de aplicações da série (não é dose de medicamento)
  series_interval_days  SMALLINT UNSIGNED NULL,
  booster_interval_days SMALLINT UNSIGNED NULL,                  -- nulo = sem reforço
  notes                 VARCHAR(500) NULL,
  source_reference      VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_care_protocols_clinic_species_product (clinic_id, species_id, product_id),
  CONSTRAINT fk_care_protocols_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_care_protocols_species
    FOREIGN KEY (species_id) REFERENCES species (id) ON DELETE RESTRICT,
  -- produto precisa ser da mesma clínica do protocolo
  CONSTRAINT fk_care_protocols_product
    FOREIGN KEY (product_id, clinic_id) REFERENCES care_products (id, clinic_id) ON DELETE RESTRICT,
  CONSTRAINT ck_care_protocols_age_range CHECK (
    max_age_days IS NULL OR max_age_days >= min_age_days
  ),
  CONSTRAINT ck_care_protocols_series CHECK (series_doses >= 1),
  CONSTRAINT ck_care_protocols_source CHECK (CHAR_LENGTH(TRIM(source_reference)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE food_types (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id        INT UNSIGNED NOT NULL,
  species_id       TINYINT UNSIGNED NOT NULL,
  life_stage_id    INT UNSIGNED NULL,                              -- nulo = qualquer estágio
  size_category    ENUM('small', 'medium', 'large', 'giant') NULL, -- nulo = qualquer porte
  special_need     VARCHAR(100) NULL,
  name             VARCHAR(120) NOT NULL,                          -- tipo de ração, nunca marca
  description      VARCHAR(500) NULL,
  feeding_notes    VARCHAR(500) NULL,
  source_reference VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_food_types_clinic_species (clinic_id, species_id),
  CONSTRAINT fk_food_types_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_food_types_species
    FOREIGN KEY (species_id) REFERENCES species (id) ON DELETE RESTRICT,
  -- estágio de vida precisa ser da mesma clínica (NULL não é validado, como esperado)
  CONSTRAINT fk_food_types_life_stage
    FOREIGN KEY (life_stage_id, clinic_id) REFERENCES life_stages (id, clinic_id) ON DELETE RESTRICT,
  CONSTRAINT ck_food_types_source CHECK (CHAR_LENGTH(TRIM(source_reference)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- PETS (criada depois de users, species e breeds, de que depende)
-- -----------------------------------------------------------------------------

CREATE TABLE pets (
  id                      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id               INT UNSIGNED NOT NULL,
  user_id                 INT UNSIGNED NOT NULL,
  species_id              TINYINT UNSIGNED NOT NULL,
  breed_id                INT UNSIGNED NULL,                       -- raça é opcional
  name                    VARCHAR(80)  NOT NULL,
  sex                     ENUM('male', 'female') NOT NULL,
  birth_date              DATE         NOT NULL,
  birth_date_is_estimated TINYINT(1)   NOT NULL DEFAULT 0,
  size_category           ENUM('small', 'medium', 'large', 'giant') NULL,  -- só cães (D-011)
  neutered                TINYINT(1)   NOT NULL DEFAULT 0,
  special_need            VARCHAR(100) NULL,
  microchip_code          VARCHAR(30)  NULL,
  photo_path              VARCHAR(255) NULL,
  notes                   VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pets_id_clinic (id, clinic_id),
  KEY idx_pets_clinic_user (clinic_id, user_id),
  KEY idx_pets_species (species_id),
  KEY idx_pets_breed_clinic (breed_id, clinic_id),
  CONSTRAINT fk_pets_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_pets_species
    FOREIGN KEY (species_id) REFERENCES species (id) ON DELETE RESTRICT,
  -- tutor da mesma clínica; excluir o tutor remove também o histórico clínico
  CONSTRAINT fk_pets_user
    FOREIGN KEY (user_id, clinic_id) REFERENCES users (id, clinic_id) ON DELETE CASCADE,
  -- raça da mesma clínica (breed_id nulo não é validado)
  CONSTRAINT fk_pets_breed
    FOREIGN KEY (breed_id, clinic_id) REFERENCES breeds (id, clinic_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- HISTÓRICO CLÍNICO
-- ---------------------------------------------------------------------------

CREATE TABLE care_records (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id        INT UNSIGNED NOT NULL,
  pet_id           INT UNSIGNED NOT NULL,
  product_id       INT UNSIGNED NOT NULL,
  applied_on       DATE         NOT NULL,
  dose_number      TINYINT UNSIGNED NOT NULL DEFAULT 1,
  next_due_on      DATE         NULL,
  batch_number     VARCHAR(80)  NULL,
  veterinarian_name VARCHAR(120) NULL,
  notes            VARCHAR(500) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_care_records_id_clinic (id, clinic_id),
  KEY idx_care_records_pet_applied (pet_id, applied_on),
  KEY idx_care_records_next_due (next_due_on),
  CONSTRAINT fk_care_records_pet
    FOREIGN KEY (pet_id, clinic_id) REFERENCES pets (id, clinic_id) ON DELETE CASCADE,
  CONSTRAINT fk_care_records_product
    FOREIGN KEY (product_id, clinic_id) REFERENCES care_products (id, clinic_id) ON DELETE RESTRICT,
  CONSTRAINT ck_care_records_dose_number CHECK (dose_number >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE weight_records (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id  INT UNSIGNED NOT NULL,
  pet_id     INT UNSIGNED NOT NULL,
  weighed_on DATE         NOT NULL,
  weight_kg  DECIMAL(5,2) NOT NULL,
  notes      VARCHAR(500) NULL,
  PRIMARY KEY (id),
  KEY idx_weight_records_pet_weighed (pet_id, weighed_on),
  CONSTRAINT fk_weight_records_pet
    FOREIGN KEY (pet_id, clinic_id) REFERENCES pets (id, clinic_id) ON DELETE CASCADE,
  CONSTRAINT ck_weight_records_range CHECK (weight_kg BETWEEN 0.05 AND 150.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vet_visits (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id        INT UNSIGNED NOT NULL,
  pet_id           INT UNSIGNED NOT NULL,
  visited_on       DATE         NOT NULL,
  reason           VARCHAR(160) NULL,
  notes            TEXT         NULL,
  veterinarian_name VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vet_visits_id_clinic (id, clinic_id),
  KEY idx_vet_visits_pet_visited (pet_id, visited_on),
  CONSTRAINT fk_vet_visits_pet
    FOREIGN KEY (pet_id, clinic_id) REFERENCES pets (id, clinic_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE visit_attachments (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id    INT UNSIGNED NOT NULL,
  vet_visit_id INT UNSIGNED NOT NULL,
  file_name    VARCHAR(255) NOT NULL,
  size_bytes   INT UNSIGNED NOT NULL,
  content      MEDIUMBLOB    NOT NULL,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_visit_attachments_visit (vet_visit_id, clinic_id),
  CONSTRAINT fk_visit_attachments_vet_visit
    FOREIGN KEY (vet_visit_id, clinic_id)
    REFERENCES vet_visits (id, clinic_id) ON DELETE CASCADE,
  CONSTRAINT ck_visit_attachments_size CHECK (size_bytes BETWEEN 1 AND 2097152)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notifications (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  clinic_id      INT UNSIGNED NOT NULL,
  user_id        INT UNSIGNED NOT NULL,
  pet_id         INT UNSIGNED NOT NULL,
  care_record_id INT UNSIGNED NULL,
  kind           ENUM('upcoming', 'due_today', 'overdue', 'document_available') NOT NULL,
  title          VARCHAR(160) NOT NULL,
  message        VARCHAR(500) NOT NULL,
  due_on         DATE         NULL,
  read_at        DATETIME     NULL,
  email_sent_at  DATETIME     NULL,
  dedupe_key     VARCHAR(191) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_notifications_dedupe_key (dedupe_key),
  KEY idx_notifications_user_read (user_id, read_at),
  CONSTRAINT fk_notifications_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id, clinic_id) REFERENCES users (id, clinic_id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_pet
    FOREIGN KEY (pet_id, clinic_id) REFERENCES pets (id, clinic_id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_care_record
    FOREIGN KEY (care_record_id, clinic_id)
    REFERENCES care_records (id, clinic_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
