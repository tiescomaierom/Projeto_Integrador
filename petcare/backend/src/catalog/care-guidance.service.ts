import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CareProduct } from '../database/entities/care-product.entity';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { Species } from '../database/entities/species.entity';
import {
  CreateCareProtocolDto,
  CreateFoodTypeDto,
  CreateLifeStageDto,
} from './dto/care-guidance.dto';

// Protocolos, estágios de vida e tipos de ração da clínica. Sempre filtra o clinicId do token.
@Injectable()
export class CareGuidanceService {
  constructor(
    @InjectRepository(Species) private readonly species: Repository<Species>,
    @InjectRepository(CareProduct) private readonly products: Repository<CareProduct>,
    @InjectRepository(CareProtocol) private readonly protocols: Repository<CareProtocol>,
    @InjectRepository(LifeStage) private readonly lifeStages: Repository<LifeStage>,
    @InjectRepository(FoodType) private readonly foods: Repository<FoodType>,
  ) {}

  listLifeStages(clinicId: number, speciesId?: number): Promise<LifeStage[]> {
    return this.lifeStages.find({
      where: { clinicId, ...(speciesId ? { speciesId } : {}) },
      order: { speciesId: 'ASC', minAgeMonths: 'ASC' },
    });
  }

  async createLifeStage(clinicId: number, dto: CreateLifeStageDto): Promise<LifeStage> {
    const species = await this.requireSpecies(dto.speciesId);
    if (dto.maxAgeMonths != null && dto.maxAgeMonths < dto.minAgeMonths) {
      throw new BadRequestException('A idade máxima deve ser maior ou igual à mínima.');
    }
    return this.lifeStages.save(
      this.lifeStages.create({
        clinicId,
        speciesId: species.id,
        // Porte só existe para cães (D-011)
        sizeCategory: species.code === 'dog' ? (dto.sizeCategory ?? null) : null,
        name: dto.name.trim(),
        minAgeMonths: dto.minAgeMonths,
        maxAgeMonths: dto.maxAgeMonths ?? null,
        sourceReference: dto.sourceReference.trim(),
      }),
    );
  }

  listProtocols(clinicId: number, speciesId?: number): Promise<CareProtocol[]> {
    return this.protocols.find({
      where: { clinicId, ...(speciesId ? { speciesId } : {}) },
      relations: { product: true },
      order: { speciesId: 'ASC', minAgeDays: 'ASC' },
    });
  }

  async createProtocol(clinicId: number, dto: CreateCareProtocolDto): Promise<CareProtocol> {
    const species = await this.requireSpecies(dto.speciesId);
    // Produto só do catálogo da própria clínica
    const product = await this.products.findOneBy({
      id: dto.productId,
      clinicId,
      isActive: true,
    });
    if (!product) {
      throw new BadRequestException('Produto inválido para esta clínica.');
    }
    if (dto.maxAgeDays != null && dto.maxAgeDays < dto.minAgeDays) {
      throw new BadRequestException('A idade máxima deve ser maior ou igual à mínima.');
    }
    if (dto.seriesDoses > 1 && !dto.seriesIntervalDays) {
      throw new BadRequestException('Informe o intervalo entre as aplicações da série.');
    }
    return this.protocols.save(
      this.protocols.create({
        clinicId,
        productId: product.id,
        speciesId: species.id,
        minAgeDays: dto.minAgeDays,
        maxAgeDays: dto.maxAgeDays ?? null,
        isCore: dto.isCore,
        seriesDoses: dto.seriesDoses,
        seriesIntervalDays: dto.seriesIntervalDays ?? null,
        boosterIntervalDays: dto.boosterIntervalDays ?? null,
        notes: dto.notes?.trim() || null,
        sourceReference: dto.sourceReference.trim(),
      }),
    );
  }

  async deleteProtocol(clinicId: number, id: number): Promise<void> {
    const result = await this.protocols.delete({ id, clinicId });
    if (!result.affected) {
      throw new NotFoundException();
    }
  }

  listFoodTypes(clinicId: number, speciesId?: number): Promise<FoodType[]> {
    return this.foods.find({
      where: { clinicId, ...(speciesId ? { speciesId } : {}) },
      order: { speciesId: 'ASC', name: 'ASC' },
    });
  }

  async createFoodType(clinicId: number, dto: CreateFoodTypeDto): Promise<FoodType> {
    const species = await this.requireSpecies(dto.speciesId);
    if (dto.lifeStageId) {
      // Estágio da mesma clínica e da mesma espécie
      const stage = await this.lifeStages.findOneBy({
        id: dto.lifeStageId,
        clinicId,
        speciesId: species.id,
      });
      if (!stage) {
        throw new BadRequestException('Estágio de vida inválido para esta espécie.');
      }
    }
    return this.foods.save(
      this.foods.create({
        clinicId,
        speciesId: species.id,
        lifeStageId: dto.lifeStageId ?? null,
        sizeCategory: species.code === 'dog' ? (dto.sizeCategory ?? null) : null,
        specialNeed: dto.specialNeed?.trim() || null,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        feedingNotes: dto.feedingNotes?.trim() || null,
        sourceReference: dto.sourceReference.trim(),
      }),
    );
  }

  async deleteFoodType(clinicId: number, id: number): Promise<void> {
    const result = await this.foods.delete({ id, clinicId });
    if (!result.affected) {
      throw new NotFoundException();
    }
  }

  private async requireSpecies(speciesId: number): Promise<Species> {
    const species = await this.species.findOneBy({ id: speciesId });
    if (!species) {
      throw new BadRequestException('Espécie inválida.');
    }
    return species;
  }
}
