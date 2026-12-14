import { MigrationInterface, QueryRunner } from 'typeorm';

// Espécies globais da D-011. Não é dado veterinário: só a lista de espécies atendidas.
const SPECIES: [code: string, name: string][] = [
  ['dog', 'Cão'],
  ['cat', 'Gato'],
  ['rabbit', 'Coelho'],
  ['guinea_pig', 'Porquinho-da-índia'],
  ['hamster', 'Hamster'],
  ['chinchilla', 'Chinchila'],
  ['gerbil', 'Gerbil'],
  ['rat', 'Rato'],
  ['ferret', 'Furão'],
  ['cockatiel', 'Calopsita'],
  ['budgerigar', 'Periquito-australiano'],
  ['lovebird', 'Agapornis'],
  ['canary', 'Canário'],
  ['tortoise', 'Jabuti'],
];

export class SeedSpecies1796770000001 implements MigrationInterface {
  name = 'SeedSpecies1796770000001';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const [code, name] of SPECIES) {
      await queryRunner.query(
        'INSERT INTO species (code, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)',
        [code, name],
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const codes = SPECIES.map(([code]) => code);
    await queryRunner.query(
      `DELETE FROM species WHERE code IN (${codes.map(() => '?').join(', ')})`,
      codes,
    );
  }
}
