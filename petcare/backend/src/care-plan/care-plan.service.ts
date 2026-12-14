import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { FoodType } from '../database/entities/food-type.entity';
import { LifeStage } from '../database/entities/life-stage.entity';
import { PetsService } from '../pets/pets.service';
import {
  buildCareItems,
  findLifeStage,
  PlanFood,
  PlanItem,
  recommendFoods,
} from './care-plan.rules';

export interface CarePlan {
  notice: string;
  items: PlanItem[];
  lifeStage: { name: string; sourceReference: string } | null;
  foods: PlanFood[];
}

const NOTICE = 'Conteúdo informativo. Não substitui a avaliação do médico-veterinário.';

@Injectable()
export class CarePlanService {
  constructor(
    private readonly clock: ClockService,
    private readonly petsService: PetsService,
    @InjectRepository(CareProtocol) private readonly protocols: Repository<CareProtocol>,
    @InjectRepository(CareRecord) private readonly records: Repository<CareRecord>,
    @InjectRepository(LifeStage) private readonly lifeStages: Repository<LifeStage>,
    @InjectRepository(FoodType) private readonly foods: Repository<FoodType>,
  ) {}

  // Usa SÓ o catálogo da clínica do pet (sem fallback para outra clínica nem para o modelo)
  // e SÓ itens da espécie do pet: produto de uma espécie nunca é cruzado com outra.
  async getPlan(user: AuthUser, petId: number): Promise<CarePlan> {
    const pet = await this.petsService.findAccessiblePet(user, petId);
    const scope = { clinicId: pet.clinicId, speciesId: pet.speciesId };
    const today = this.clock.today();

    const [protocols, records, stages, foods] = await Promise.all([
      this.protocols.find({ where: scope, relations: { product: true } }),
      this.records.find({ where: { clinicId: pet.clinicId, petId: pet.id } }),
      this.lifeStages.find({ where: scope }),
      this.foods.find({ where: scope }),
    ]);

    const planPet = {
      birthDate: pet.birthDate,
      sizeCategory: pet.sizeCategory,
      specialNeed: pet.specialNeed,
    };

    const items = buildCareItems(
      planPet,
      protocols
        .filter((protocol) => protocol.product.isActive)
        .map((protocol) => ({
          productId: protocol.productId,
          productName: protocol.product.name,
          productType: protocol.product.type,
          isCore: protocol.isCore,
          minAgeDays: protocol.minAgeDays,
          maxAgeDays: protocol.maxAgeDays,
          seriesDoses: protocol.seriesDoses,
          seriesIntervalDays: protocol.seriesIntervalDays,
          boosterIntervalDays: protocol.boosterIntervalDays,
          notes: protocol.notes,
          sourceReference: protocol.sourceReference,
        })),
      records.map((record) => ({
        productId: record.productId,
        appliedOn: record.appliedOn,
        doseNumber: record.doseNumber,
        nextDueOn: record.nextDueOn,
      })),
      today,
    );

    const stage = findLifeStage(planPet, stages, today);
    return {
      notice: NOTICE,
      items,
      lifeStage: stage ? { name: stage.name, sourceReference: stage.sourceReference } : null,
      foods: recommendFoods(planPet, stage, foods),
    };
  }
}
