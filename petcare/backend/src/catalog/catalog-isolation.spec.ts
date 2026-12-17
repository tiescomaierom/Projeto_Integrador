import { FindManyOptions, FindOptionsWhere, Repository } from 'typeorm';
import { Breed } from '../database/entities/breed.entity';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { BreedsService } from './breeds/breeds.service';
import { CareProductsService } from './care-products/care-products.service';
import { CareProtocolsService } from './care-protocols/care-protocols.service';
import { FoodTypesService } from './food-types/food-types.service';
import { LifeStagesService } from './life-stages/life-stages.service';

type ClinicCatalogItem = { id: number; clinicId: number };
type ScopedCatalogService<T extends ClinicCatalogItem> = {
  findAllForClinic: (clinicId: number) => Promise<T[]>;
  findOneForClinic: (clinicId: number, id: number) => Promise<T | null>;
};

const createRepository = <T extends ClinicCatalogItem>(items: T[]) => {
  const matches = (item: T, where: FindOptionsWhere<T>): boolean =>
    Object.entries(where).every(([field, value]) => item[field as keyof T] === value);
  const find = jest.fn(async (options: FindManyOptions<T>) => {
    const where = options.where as FindOptionsWhere<T>;
    return items.filter((item) => matches(item, where));
  });
  const findOneBy = jest.fn(
    async (where: FindOptionsWhere<T>) => items.find((item) => matches(item, where)) ?? null,
  );
  const repository = { find, findOneBy } as unknown as Repository<T>;

  return { repository, find, findOneBy };
};

const verifyClinicIsolation = async <T extends ClinicCatalogItem>(
  service: ScopedCatalogService<T>,
  repository: ReturnType<typeof createRepository<T>>,
  clinicAItem: T,
  clinicBItem: T,
): Promise<void> => {
  await expect(service.findAllForClinic(clinicAItem.clinicId)).resolves.toEqual([clinicAItem]);
  expect(repository.find).toHaveBeenCalledWith({ where: { clinicId: clinicAItem.clinicId } });

  await expect(service.findOneForClinic(clinicAItem.clinicId, clinicBItem.id)).resolves.toBeNull();
  expect(repository.findOneBy).toHaveBeenCalledWith({
    clinicId: clinicAItem.clinicId,
    id: clinicBItem.id,
  });
};

describe('clinic catalog isolation', () => {
  it('scopes breed reads to the active clinic', async () => {
    const clinicAItem = Object.assign(new Breed(), { id: 1, clinicId: 10 });
    const clinicBItem = Object.assign(new Breed(), { id: 2, clinicId: 20 });
    const repository = createRepository([clinicAItem, clinicBItem]);

    await verifyClinicIsolation(
      new BreedsService(repository.repository),
      repository,
      clinicAItem,
      clinicBItem,
    );
  });

  it('scopes life-stage reads to the active clinic', async () => {
    const clinicAItem = Object.assign(new LifeStage(), { id: 1, clinicId: 10 });
    const clinicBItem = Object.assign(new LifeStage(), { id: 2, clinicId: 20 });
    const repository = createRepository([clinicAItem, clinicBItem]);

    await verifyClinicIsolation(
      new LifeStagesService(repository.repository),
      repository,
      clinicAItem,
      clinicBItem,
    );
  });

  it('scopes care-product reads to the active clinic', async () => {
    const clinicAItem = Object.assign(new CareProduct(), { id: 1, clinicId: 10 });
    const clinicBItem = Object.assign(new CareProduct(), { id: 2, clinicId: 20 });
    const repository = createRepository([clinicAItem, clinicBItem]);

    await verifyClinicIsolation(
      new CareProductsService(repository.repository),
      repository,
      clinicAItem,
      clinicBItem,
    );
  });

  it('scopes care-protocol reads to the active clinic', async () => {
    const clinicAItem = Object.assign(new CareProtocol(), { id: 1, clinicId: 10 });
    const clinicBItem = Object.assign(new CareProtocol(), { id: 2, clinicId: 20 });
    const repository = createRepository([clinicAItem, clinicBItem]);

    await verifyClinicIsolation(
      new CareProtocolsService(repository.repository),
      repository,
      clinicAItem,
      clinicBItem,
    );
  });

  it('scopes food-type reads to the active clinic', async () => {
    const clinicAItem = Object.assign(new FoodType(), { id: 1, clinicId: 10 });
    const clinicBItem = Object.assign(new FoodType(), { id: 2, clinicId: 20 });
    const repository = createRepository([clinicAItem, clinicBItem]);

    await verifyClinicIsolation(
      new FoodTypesService(repository.repository),
      repository,
      clinicAItem,
      clinicBItem,
    );
  });
});
