import { MigrationInterface, QueryRunner } from 'typeorm';
import { Clinic } from '../entities/clinic.entity';
import { Species } from '../entities/species.entity';

const speciesSeed: Pick<Species, 'code' | 'name'>[] = [
  { code: 'dog', name: 'Cão' },
  { code: 'cat', name: 'Gato' },
  { code: 'rabbit', name: 'Coelho' },
  { code: 'guinea_pig', name: 'Porquinho-da-índia' },
  { code: 'hamster', name: 'Hamster' },
  { code: 'chinchilla', name: 'Chinchila' },
  { code: 'gerbil', name: 'Gerbil' },
  { code: 'rat', name: 'Rato doméstico (twister)' },
  { code: 'ferret', name: 'Furão' },
  { code: 'cockatiel', name: 'Calopsita' },
  { code: 'budgerigar', name: 'Periquito-australiano' },
  { code: 'lovebird', name: 'Agapornis' },
  { code: 'canary', name: 'Canário' },
  { code: 'tortoise', name: 'Jabuti' },
];

export class SeedBaseSpeciesAndClinic1796770001000 implements MigrationInterface {
  name = 'SeedBaseSpeciesAndClinic1796770001000';

  async up(queryRunner: QueryRunner): Promise<void> {
    const speciesRepository = queryRunner.manager.getRepository(Species);

    for (const speciesData of speciesSeed) {
      const existingSpecies = await speciesRepository.findOneBy({ code: speciesData.code });
      if (existingSpecies) {
        if (existingSpecies.name !== speciesData.name) {
          throw new Error(`Species "${speciesData.code}" already exists with a different name`);
        }
        continue;
      }

      await speciesRepository.insert(speciesData);
    }

    const clinicRepository = queryRunner.manager.getRepository(Clinic);
    const templateClinic = await clinicRepository.findOneBy({ slug: 'catalogo-base' });

    if (templateClinic) {
      if (!templateClinic.isTemplate) {
        throw new Error('Clinic "catalogo-base" exists but is not marked as a template');
      }
      return;
    }

    await clinicRepository.insert({
      slug: 'catalogo-base',
      name: 'Catálogo Base PetCare',
      isTemplate: true,
    });
  }

  async down(): Promise<void> {
    // Keep shared reference data when reverting application history.
  }
}
