import { BadRequestException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Breed } from '../database/entities/breed.entity';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { Clinic } from '../database/entities/clinic.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';

export interface CatalogCloneSummary {
  breeds: number;
  lifeStages: number;
  careProducts: number;
  careProtocols: number;
  foodTypes: number;
}

// Tira id e clinic_id da cópia (o banco gera o id novo e o clinic_id é o da clínica nova)
const copyFor = <T extends { id: number; clinicId: number }>(
  row: T,
  clinicId: number,
): Omit<T, 'id'> => {
  const { id, ...rest } = row;
  void id;
  return { ...rest, clinicId };
};

// Copia o catálogo-base (clínica-modelo) para uma clínica nova, em UMA transação (AGENTS.md §3).
// Depois do clone a clínica é independente: não há sincronização com o modelo.
@Injectable()
export class CatalogCloneService {
  async clone(manager: EntityManager, targetClinicId: number): Promise<CatalogCloneSummary> {
    const template = await manager.findOneBy(Clinic, { isTemplate: true });
    if (!template) {
      throw new BadRequestException('Clínica-modelo (catalogo-base) não encontrada.');
    }
    const source = { clinicId: template.id };

    // Produtos e estágios de vida são referenciados por outras tabelas: ids novos são mapeados
    const productIds = new Map<number, number>();
    const products = await manager.find(CareProduct, { where: source, order: { id: 'ASC' } });
    for (const product of products) {
      const saved = await manager.save(
        manager.create(CareProduct, copyFor(product, targetClinicId)),
      );
      productIds.set(product.id, saved.id);
    }

    const stageIds = new Map<number, number>();
    const stages = await manager.find(LifeStage, { where: source, order: { id: 'ASC' } });
    for (const stage of stages) {
      const saved = await manager.save(manager.create(LifeStage, copyFor(stage, targetClinicId)));
      stageIds.set(stage.id, saved.id);
    }

    // Quem aponta para produto ou estágio troca o id antigo pelo novo
    const protocols = await manager.find(CareProtocol, { where: source });
    const protocolRows = protocols.map((protocol) => ({
      ...copyFor(protocol, targetClinicId),
      productId: productIds.get(protocol.productId) ?? protocol.productId,
    }));

    const foods = await manager.find(FoodType, { where: source });
    const foodRows = foods.map((food) => ({
      ...copyFor(food, targetClinicId),
      lifeStageId: food.lifeStageId ? (stageIds.get(food.lifeStageId) ?? null) : null,
    }));

    const breeds = await manager.find(Breed, { where: source });
    const breedRows = breeds.map((breed) => copyFor(breed, targetClinicId));

    // Inserções em lote (nada depende dessas tabelas)
    for (const [entity, rows] of [
      [CareProtocol, protocolRows],
      [FoodType, foodRows],
      [Breed, breedRows],
    ] as const) {
      if (rows.length > 0) {
        await manager.insert(entity, rows as never);
      }
    }

    return {
      breeds: breeds.length,
      lifeStages: stages.length,
      careProducts: products.length,
      careProtocols: protocols.length,
      foodTypes: foods.length,
    };
  }
}
