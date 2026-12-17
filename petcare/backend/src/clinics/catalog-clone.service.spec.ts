import { EntityManager } from 'typeorm';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { CatalogCloneService } from './catalog-clone.service';

// Manager falso: registra o que seria gravado e devolve ids novos previsíveis
const buildManager = () => {
  const inserted: Record<string, Record<string, unknown>[]> = {};
  let nextId = 900;
  const tables = new Map<unknown, unknown[]>([
    [CareProduct, [{ id: 1, clinicId: 1, type: 'vaccine', name: 'P1' }]],
    [LifeStage, [{ id: 5, clinicId: 1, name: 'Filhote' }]],
    [CareProtocol, [{ id: 7, clinicId: 1, productId: 1, speciesId: 1, sourceReference: 's' }]],
    [FoodType, [{ id: 8, clinicId: 1, lifeStageId: 5, name: 'R1', sourceReference: 's' }]],
  ]);
  const manager = {
    findOneBy: jest.fn().mockResolvedValue({ id: 1, isTemplate: true }),
    find: jest.fn((entity: unknown) => Promise.resolve(tables.get(entity) ?? [])),
    create: jest.fn((_entity: unknown, data: object) => data),
    save: jest.fn((data: object) => Promise.resolve({ ...data, id: nextId++ })),
    insert: jest.fn((entity: { name: string }, rows: Record<string, unknown>[]) => {
      inserted[entity.name] = rows;
      return Promise.resolve();
    }),
  };
  return { manager: manager as unknown as EntityManager, inserted, raw: manager };
};

describe('CatalogCloneService', () => {
  it('copies the template catalog to the new clinic and remaps product and stage ids', async () => {
    const { manager, inserted } = buildManager();
    const summary = await new CatalogCloneService().clone(manager, 42);

    expect(summary).toEqual({
      breeds: 0,
      lifeStages: 1,
      careProducts: 1,
      careProtocols: 1,
      foodTypes: 1,
    });
    // protocolo aponta para o produto NOVO (900), e tudo na clínica nova (42)
    expect(inserted.CareProtocol[0]).toMatchObject({ clinicId: 42, productId: 900 });
    expect(inserted.CareProtocol[0]).not.toHaveProperty('id');
    // ração aponta para o estágio NOVO (901)
    expect(inserted.FoodType[0]).toMatchObject({ clinicId: 42, lifeStageId: 901 });
  });

  it('fails when there is no template clinic', async () => {
    const { manager, raw } = buildManager();
    raw.findOneBy.mockResolvedValue(null);
    await expect(new CatalogCloneService().clone(manager, 42)).rejects.toThrow('modelo');
  });
});
