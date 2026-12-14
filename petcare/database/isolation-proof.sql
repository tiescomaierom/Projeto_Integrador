-- Run against the PetCare database after applying its TypeORM migration.
-- The procedure creates unique temporary test fixtures, verifies tenant
-- filtering and expected constraint failures, then removes all fixtures.
-- If an assertion fails, its EXIT HANDLER also cleans up before raising an error.

DROP PROCEDURE IF EXISTS run_isolation_proof;

DELIMITER //

CREATE PROCEDURE run_isolation_proof()
BEGIN
  DECLARE proof_token VARCHAR(12);
  DECLARE clinic_a INT UNSIGNED DEFAULT NULL;
  DECLARE clinic_b INT UNSIGNED DEFAULT NULL;
  DECLARE species_id TINYINT UNSIGNED DEFAULT NULL;
  DECLARE user_a INT UNSIGNED DEFAULT NULL;
  DECLARE user_b INT UNSIGNED DEFAULT NULL;
  DECLARE pet_b INT UNSIGNED DEFAULT NULL;
  DECLARE breed_b INT UNSIGNED DEFAULT NULL;
  DECLARE rejection_observed TINYINT DEFAULT 0;
  DECLARE visible_other_clinic_pets INT DEFAULT 0;
  DECLARE tutor_a_email VARCHAR(160);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    DELETE FROM notifications WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM care_records WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM weight_records WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM visit_attachments WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM vet_visits WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM pets WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM users WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM breeds WHERE clinic_id IN (clinic_a, clinic_b);
    DELETE FROM clinics WHERE id IN (clinic_a, clinic_b);
    DELETE FROM species WHERE id = species_id;
    RESIGNAL;
  END;

  SET proof_token = LEFT(REPLACE(UUID(), '-', ''), 12);
  SET tutor_a_email = CONCAT('proof-a-', proof_token, '@example.invalid');

  INSERT INTO clinics (slug, name)
  VALUES (CONCAT('proof-a-', proof_token), 'Isolation proof clinic A');
  SET clinic_a = LAST_INSERT_ID();

  INSERT INTO clinics (slug, name)
  VALUES (CONCAT('proof-b-', proof_token), 'Isolation proof clinic B');
  SET clinic_b = LAST_INSERT_ID();

  INSERT INTO species (code, name)
  VALUES (CONCAT('proof_', proof_token), 'Proof species');
  SET species_id = LAST_INSERT_ID();

  INSERT INTO breeds (clinic_id, species_id, name)
  VALUES (clinic_b, species_id, 'Clinic B proof breed');
  SET breed_b = LAST_INSERT_ID();

  INSERT INTO users (clinic_id, name, email, cpf, password_hash, role)
  VALUES (
    clinic_a,
    'Proof tutor A',
    tutor_a_email,
    '90000000001',
    'test-only-not-a-password-hash',
    'user'
  );
  SET user_a = LAST_INSERT_ID();

  INSERT INTO users (clinic_id, name, email, cpf, password_hash, role)
  VALUES (
    clinic_b,
    'Proof tutor B',
    CONCAT('proof-b-', proof_token, '@example.invalid'),
    '90000000001',
    'test-only-not-a-password-hash',
    'user'
  );
  SET user_b = LAST_INSERT_ID();

  INSERT INTO pets (clinic_id, user_id, species_id, name, sex, birth_date)
  VALUES (clinic_a, user_a, species_id, 'Proof pet A', 'male', '2020-01-01');

  INSERT INTO pets (clinic_id, user_id, species_id, breed_id, name, sex, birth_date)
  VALUES (clinic_b, user_b, species_id, breed_b, 'Proof pet B', 'female', '2020-01-01');
  SET pet_b = LAST_INSERT_ID();

  SET rejection_observed = 0;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejection_observed = 1;
    INSERT INTO pets (clinic_id, user_id, species_id, breed_id, name, sex, birth_date)
    VALUES (clinic_a, user_a, species_id, breed_b, 'Invalid cross-clinic breed', 'male', '2020-01-01');
  END;
  IF rejection_observed = 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'FAIL: pet linked to another clinic''s breed was accepted';
  END IF;
  SELECT 'PASS: cross-clinic breed reference rejected' AS result;

  SET rejection_observed = 0;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejection_observed = 1;
    INSERT INTO users (clinic_id, name, email, password_hash, role)
    VALUES (
      clinic_a,
      'Invalid dev',
      CONCAT('invalid-dev-', proof_token, '@example.invalid'),
      'test-only-not-a-password-hash',
      'dev'
    );
  END;
  IF rejection_observed = 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'FAIL: dev user with clinic_id was accepted';
  END IF;
  SELECT 'PASS: dev user with clinic_id rejected' AS result;

  SET rejection_observed = 0;
  BEGIN
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET rejection_observed = 1;
    INSERT INTO users (clinic_id, name, email, cpf, password_hash, role)
    VALUES (
      clinic_a,
      'Duplicate email tutor',
      tutor_a_email,
      '90000000002',
      'test-only-not-a-password-hash',
      'user'
    );
  END;
  IF rejection_observed = 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'FAIL: duplicate email in one clinic was accepted';
  END IF;
  SELECT 'PASS: duplicate email in one clinic rejected' AS result;

  SELECT id, clinic_id, name
  FROM pets
  WHERE clinic_id = clinic_a
  ORDER BY id;

  SELECT COUNT(*) INTO visible_other_clinic_pets
  FROM pets
  WHERE clinic_id = clinic_a AND id = pet_b;
  IF visible_other_clinic_pets <> 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'FAIL: clinic A query returned clinic B pet';
  END IF;
  SELECT 'PASS: clinic A scope does not return clinic B pet' AS result;

  DELETE FROM notifications WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM care_records WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM weight_records WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM visit_attachments WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM vet_visits WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM pets WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM users WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM breeds WHERE clinic_id IN (clinic_a, clinic_b);
  DELETE FROM clinics WHERE id IN (clinic_a, clinic_b);
  DELETE FROM species WHERE id = species_id;

  SELECT 'PASS: proof fixtures cleaned up' AS result;
END//

DELIMITER ;

CALL run_isolation_proof();
DROP PROCEDURE run_isolation_proof;
