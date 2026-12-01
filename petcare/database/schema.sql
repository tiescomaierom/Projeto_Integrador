-- =============================================================================
-- PetCare · database/schema.sql  (parte 1 de 2: plataforma, usuários/pets e catálogo)
--
-- Banco alvo: MariaDB 11.4 (alwaysdata, D-012). Funciona também no MySQL >= 8.0.16.
-- Execute em um banco VAZIO. O script não apaga nada (sem DROP).
-- A parte 2 (care_records, weight_records, vet_visits, notifications e índices
-- restantes) entra no card 21.
--
-- Isolamento entre clínicas no banco:
--   * toda tabela de tenant tem clinic_id;
--   * UNIQUE (id, clinic_id) nas tabelas "pai" e FKs compostas (x_id, clinic_id)
--     nas tabelas "filha": o banco recusa vínculo entre clínicas diferentes.
-- Regras de conteúdo: nenhuma coluna de dose; source_reference é obrigatório
-- (e não pode ser vazio) em life_stages, care_protocols e food_types.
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
  phone        VARCHAR(30)   NULL,
  email        VARCHAR(160)  NULL,
  address_line VARCHAR(160)  NULL,
  city         VARCHAR(80)   NULL,
  state        CHAR(2)       NULL,
  is_template  TINYINT(1)    NOT NULL DEFAULT 0,      -- clínica-modelo (catalogo-base)
  is_active    TINYINT(1)    NOT NULL DEFAULT 1,      -- clínica nunca é excluída
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clinics_slug (slug)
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
  email                 VARCHAR(160) NOT NULL,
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
  UNIQUE KEY uq_users_id_clinic (id, clinic_id),                  -- alvo das FKs compostas
  KEY idx_users_clinic_role (clinic_id, role),
  CONSTRAINT fk_users_clinic
    FOREIGN KEY (clinic_id) REFERENCES clinics (id) ON DELETE RESTRICT,
  -- dev => sem clínica; admin/user => com clínica
  CONSTRAINT ck_users_role_clinic CHECK (
    (role = 'dev' AND clinic_id IS NULL)
    OR (role IN ('admin', 'user') AND clinic_id IS NOT NULL)
  )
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
  -- tutor da mesma clínica; excluir o tutor remove seus pets (e, na parte 2, os registros)
  CONSTRAINT fk_pets_user
    FOREIGN KEY (user_id, clinic_id) REFERENCES users (id, clinic_id) ON DELETE CASCADE,
  -- raça da mesma clínica (breed_id nulo não é validado)
  CONSTRAINT fk_pets_breed
    FOREIGN KEY (breed_id, clinic_id) REFERENCES breeds (id, clinic_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
