import { IsNull, MigrationInterface, QueryRunner, Repository, TableColumn } from 'typeorm';
import { Breed } from '../entities/breed.entity';
import { CareProduct } from '../entities/care-product.entity';
import { CareProtocol } from '../entities/care-protocol.entity';
import { Clinic } from '../entities/clinic.entity';
import { FoodType } from '../entities/food-type.entity';
import { LifeStage } from '../entities/life-stage.entity';
import { Species } from '../entities/species.entity';
import {
  breedSeeds,
  careProductSeeds,
  careProtocolSeeds,
  foodTypeSeeds,
  lifeStageSeeds,
} from '../seeds/catalog-base-data';

const catalogClinicSlug = 'catalogo-base';
const dogAdultSizeCategories = ['small', 'medium', 'large', 'giant'] as const;

const nullableValue = <T>(value: T | null): T | ReturnType<typeof IsNull> => {
  return value === null ? IsNull() : value;
};

const assertSeedMatches = <T extends object>(
  existing: T,
  expected: Partial<T>,
  fields: (keyof T)[],
  label: string,
): void => {
  for (const field of fields) {
    if (existing[field] !== expected[field]) {
      throw new Error(`Catalog seed conflict for ${label}: "${String(field)}" differs`);
    }
  }
};

export const requireDogAdultSizeStages = <
  T extends { sizeCategory: (typeof dogAdultSizeCategories)[number] | null },
>(
  stages: T[],
): T[] => {
  const foundSizes = new Set(stages.map(({ sizeCategory }) => sizeCategory));
  if (
    stages.length !== dogAdultSizeCategories.length ||
    dogAdultSizeCategories.some((size) => !foundSizes.has(size))
  ) {
    throw new Error('The generic adult dog food entry requires all four adult size stages');
  }
  return stages;
};

export class SeedCatalogBase1796770002000 implements MigrationInterface {
  name = 'SeedCatalogBase1796770002000';

  async up(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasColumn('care_products', 'source_reference'))) {
      await queryRunner.addColumn(
        'care_products',
        new TableColumn({
          name: 'source_reference',
          type: 'varchar',
          length: '500',
          isNullable: true,
        }),
      );
    }

    const clinicRepository = queryRunner.manager.getRepository(Clinic);
    const clinic = await clinicRepository.findOneBy({ slug: catalogClinicSlug });
    if (!clinic || !clinic.isTemplate) {
      throw new Error('Template clinic "catalogo-base" must exist before catalog seeding');
    }

    const speciesRepository = queryRunner.manager.getRepository(Species);
    const speciesIds = new Map<string, number>();
    const speciesCodes = new Set([
      ...breedSeeds.map(({ speciesCode }) => speciesCode),
      ...lifeStageSeeds.map(({ speciesCode }) => speciesCode),
      ...careProductSeeds.map(({ speciesCode }) => speciesCode),
      ...careProtocolSeeds.map(({ speciesCode }) => speciesCode),
      ...foodTypeSeeds.map(({ speciesCode }) => speciesCode),
    ]);

    for (const code of speciesCodes) {
      const species = await speciesRepository.findOneBy({ code });
      if (!species) {
        throw new Error(`Species "${code}" must exist before catalog seeding`);
      }
      speciesIds.set(code, species.id);
    }

    const breedRepository = queryRunner.manager.getRepository(Breed);
    for (const seed of breedSeeds) {
      const speciesId = this.requireSpeciesId(speciesIds, seed.speciesCode);
      const criteria = {
        clinicId: clinic.id,
        speciesId,
        name: seed.name,
        sizeCategory: nullableValue(seed.sizeCategory),
      };
      const existing = await breedRepository.findOneBy(criteria);
      const values = { ...criteria, sizeCategory: seed.sizeCategory };

      if (existing) {
        assertSeedMatches(
          existing,
          values,
          ['clinicId', 'speciesId', 'name', 'sizeCategory'],
          seed.name,
        );
      } else {
        await breedRepository.insert(values);
      }
    }

    const lifeStageRepository = queryRunner.manager.getRepository(LifeStage);
    for (const seed of lifeStageSeeds) {
      const speciesId = this.requireSpeciesId(speciesIds, seed.speciesCode);
      const criteria = {
        clinicId: clinic.id,
        speciesId,
        name: seed.name,
        sizeCategory: nullableValue(seed.sizeCategory),
        minAgeMonths: seed.minAgeMonths,
        maxAgeMonths: nullableValue(seed.maxAgeMonths),
      };
      const values = {
        clinicId: clinic.id,
        speciesId,
        name: seed.name,
        sizeCategory: seed.sizeCategory,
        minAgeMonths: seed.minAgeMonths,
        maxAgeMonths: seed.maxAgeMonths,
        sourceReference: seed.sourceReference,
      };
      const existing = await lifeStageRepository.findOneBy(criteria);

      if (existing) {
        assertSeedMatches(
          existing,
          values,
          [
            'clinicId',
            'speciesId',
            'name',
            'sizeCategory',
            'minAgeMonths',
            'maxAgeMonths',
            'sourceReference',
          ],
          `${seed.speciesCode}/${seed.name}`,
        );
      } else {
        await lifeStageRepository.insert(values);
      }
    }

    const careProductRepository = queryRunner.manager.getRepository(CareProduct);
    for (const seed of careProductSeeds) {
      const values = {
        clinicId: clinic.id,
        type: seed.type,
        name: seed.name,
        description: seed.description,
        sourceReference: seed.sourceReference,
        notes: seed.notes,
        isActive: seed.isActive,
      };
      const existing = await careProductRepository.findOneBy({
        clinicId: clinic.id,
        type: seed.type,
        name: seed.name,
      });

      if (existing) {
        assertSeedMatches(
          existing,
          values,
          ['clinicId', 'type', 'name', 'description', 'sourceReference', 'notes', 'isActive'],
          seed.name,
        );
      } else {
        await careProductRepository.insert(values);
      }
    }

    const careProtocolRepository = queryRunner.manager.getRepository(CareProtocol);
    for (const seed of careProtocolSeeds) {
      const speciesId = this.requireSpeciesId(speciesIds, seed.speciesCode);
      const productSeed = careProductSeeds.find(
        ({ speciesCode, name }) => speciesCode === seed.speciesCode && name === seed.productName,
      );
      if (!productSeed) {
        throw new Error(
          `Care product seed "${seed.productName}" is missing for ${seed.speciesCode}`,
        );
      }

      const product = await careProductRepository.findOneBy({
        clinicId: clinic.id,
        type: productSeed.type,
        name: seed.productName,
      });
      if (!product) {
        throw new Error(`Care product "${seed.productName}" is missing for ${seed.speciesCode}`);
      }

      const criteria = {
        clinicId: clinic.id,
        productId: product.id,
        speciesId,
        minAgeDays: seed.minAgeDays,
        maxAgeDays: nullableValue(seed.maxAgeDays),
      };
      const values = {
        ...criteria,
        maxAgeDays: seed.maxAgeDays,
        isCore: seed.isCore,
        seriesDoses: seed.seriesDoses ?? 1,
        seriesIntervalDays: seed.seriesIntervalDays,
        boosterIntervalDays: seed.boosterIntervalDays,
        notes: seed.notes,
        sourceReference: seed.sourceReference,
      };
      const existing = await careProtocolRepository.findOneBy(criteria);

      if (existing) {
        assertSeedMatches(
          existing,
          values,
          [
            'clinicId',
            'productId',
            'speciesId',
            'minAgeDays',
            'maxAgeDays',
            'isCore',
            'seriesDoses',
            'seriesIntervalDays',
            'boosterIntervalDays',
            'notes',
            'sourceReference',
          ],
          `${seed.speciesCode}/${seed.productName}/${seed.minAgeDays}`,
        );
      } else {
        const { seriesDoses, ...protocolValues } = values;
        await careProtocolRepository.insert({
          ...protocolValues,
          ...(seed.seriesDoses === null ? {} : { seriesDoses }),
        });
      }
    }

    const foodTypeRepository = queryRunner.manager.getRepository(FoodType);
    for (const seed of foodTypeSeeds) {
      const speciesId = this.requireSpeciesId(speciesIds, seed.speciesCode);
      const lifeStages = await this.findFoodLifeStages(
        lifeStageRepository,
        clinic.id,
        speciesId,
        seed.speciesCode,
        seed.lifeStageName,
        seed.sizeCategory,
      );

      for (const lifeStage of lifeStages) {
        const criteria = {
          clinicId: clinic.id,
          speciesId,
          lifeStageId: lifeStage ? lifeStage.id : IsNull(),
          sizeCategory: nullableValue(seed.sizeCategory),
          specialNeed: nullableValue(seed.specialNeed),
          name: seed.name,
        };
        const values = {
          clinicId: clinic.id,
          speciesId,
          lifeStageId: lifeStage?.id ?? null,
          sizeCategory: seed.sizeCategory,
          specialNeed: seed.specialNeed,
          name: seed.name,
          description: seed.description,
          feedingNotes: seed.feedingNotes,
          sourceReference: seed.sourceReference,
        };
        const existing = await foodTypeRepository.findOneBy(criteria);

        if (existing) {
          assertSeedMatches(
            existing,
            values,
            [
              'clinicId',
              'speciesId',
              'lifeStageId',
              'sizeCategory',
              'specialNeed',
              'name',
              'description',
              'feedingNotes',
              'sourceReference',
            ],
            `${seed.speciesCode}/${seed.name}`,
          );
        } else {
          await foodTypeRepository.insert(values);
        }
      }
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const clinicRepository = queryRunner.manager.getRepository(Clinic);
    const clinic = await clinicRepository.findOneBy({ slug: catalogClinicSlug });

    if (clinic) {
      const speciesRepository = queryRunner.manager.getRepository(Species);
      const speciesIds = new Map<string, number>();
      const speciesCodes = new Set([
        ...breedSeeds.map(({ speciesCode }) => speciesCode),
        ...lifeStageSeeds.map(({ speciesCode }) => speciesCode),
        ...careProductSeeds.map(({ speciesCode }) => speciesCode),
        ...careProtocolSeeds.map(({ speciesCode }) => speciesCode),
        ...foodTypeSeeds.map(({ speciesCode }) => speciesCode),
      ]);

      for (const code of speciesCodes) {
        const species = await speciesRepository.findOneBy({ code });
        if (species) {
          speciesIds.set(code, species.id);
        }
      }

      const lifeStageRepository = queryRunner.manager.getRepository(LifeStage);
      const foodTypeRepository = queryRunner.manager.getRepository(FoodType);

      for (const seed of foodTypeSeeds) {
        const speciesId = speciesIds.get(seed.speciesCode);
        if (speciesId === undefined) {
          continue;
        }

        const lifeStages = await this.findFoodLifeStages(
          lifeStageRepository,
          clinic.id,
          speciesId,
          seed.speciesCode,
          seed.lifeStageName,
          seed.sizeCategory,
        );

        for (const lifeStage of lifeStages) {
          const existing = await foodTypeRepository.findOneBy({
            clinicId: clinic.id,
            speciesId,
            lifeStageId: lifeStage ? lifeStage.id : IsNull(),
            sizeCategory: nullableValue(seed.sizeCategory),
            specialNeed: nullableValue(seed.specialNeed),
            name: seed.name,
          });
          if (existing) {
            await foodTypeRepository.delete({ id: existing.id });
          }
        }
      }

      const careProtocolRepository = queryRunner.manager.getRepository(CareProtocol);
      const careProductRepository = queryRunner.manager.getRepository(CareProduct);

      for (const seed of careProtocolSeeds) {
        const speciesId = speciesIds.get(seed.speciesCode);
        const productSeed = careProductSeeds.find(
          ({ speciesCode, name }) => speciesCode === seed.speciesCode && name === seed.productName,
        );
        const product = productSeed
          ? await careProductRepository.findOneBy({
              clinicId: clinic.id,
              type: productSeed.type,
              name: seed.productName,
            })
          : null;
        if (speciesId === undefined || !product) {
          continue;
        }

        const existing = await careProtocolRepository.findOneBy({
          clinicId: clinic.id,
          productId: product.id,
          speciesId,
          minAgeDays: seed.minAgeDays,
          maxAgeDays: nullableValue(seed.maxAgeDays),
        });
        if (existing) {
          await careProtocolRepository.delete({ id: existing.id });
        }
      }

      for (const seed of careProductSeeds) {
        const existing = await careProductRepository.findOneBy({
          clinicId: clinic.id,
          type: seed.type,
          name: seed.name,
        });
        if (existing) {
          await careProductRepository.delete({ id: existing.id });
        }
      }

      for (const seed of lifeStageSeeds) {
        const speciesId = speciesIds.get(seed.speciesCode);
        if (speciesId === undefined) {
          continue;
        }

        const existing = await lifeStageRepository.findOneBy({
          clinicId: clinic.id,
          speciesId,
          name: seed.name,
          sizeCategory: nullableValue(seed.sizeCategory),
          minAgeMonths: seed.minAgeMonths,
          maxAgeMonths: nullableValue(seed.maxAgeMonths),
        });
        if (existing) {
          await lifeStageRepository.delete({ id: existing.id });
        }
      }

      const breedRepository = queryRunner.manager.getRepository(Breed);
      for (const seed of breedSeeds) {
        const speciesId = speciesIds.get(seed.speciesCode);
        if (speciesId === undefined) {
          continue;
        }

        const existing = await breedRepository.findOneBy({
          clinicId: clinic.id,
          speciesId,
          name: seed.name,
          sizeCategory: nullableValue(seed.sizeCategory),
        });
        if (existing) {
          await breedRepository.delete({ id: existing.id });
        }
      }
    }

    if (await queryRunner.hasColumn('care_products', 'source_reference')) {
      await queryRunner.dropColumn('care_products', 'source_reference');
    }
  }

  private requireSpeciesId(speciesIds: Map<string, number>, speciesCode: string): number {
    const speciesId = speciesIds.get(speciesCode);
    if (speciesId === undefined) {
      throw new Error(`Species "${speciesCode}" must exist before catalog seeding`);
    }
    return speciesId;
  }

  private async findFoodLifeStages(
    repository: Repository<LifeStage>,
    clinicId: number,
    speciesId: number,
    speciesCode: string,
    lifeStageName: string | null,
    sizeCategory: (typeof dogAdultSizeCategories)[number] | null,
  ): Promise<LifeStage[]> {
    if (lifeStageName === null) {
      return [];
    }

    if (speciesCode === 'dog' && lifeStageName === 'Adulto' && sizeCategory === null) {
      const adultStages = await repository.findBy({
        clinicId,
        speciesId,
        name: lifeStageName,
      });
      return requireDogAdultSizeStages(adultStages);
    }

    const lifeStage = await repository.findOneBy({
      clinicId,
      speciesId,
      name: lifeStageName,
      sizeCategory: nullableValue(sizeCategory),
    });
    if (!lifeStage) {
      throw new Error(`Life stage "${lifeStageName}" is missing for ${speciesCode}`);
    }
    return [lifeStage];
  }
}
