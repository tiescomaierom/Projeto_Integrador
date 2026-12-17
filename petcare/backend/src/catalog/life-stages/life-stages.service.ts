import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LifeStage } from '../../database/entities/life-stage.entity';

@Injectable()
export class LifeStagesService {
  constructor(
    @InjectRepository(LifeStage)
    private readonly lifeStageRepository: Repository<LifeStage>,
  ) {}

  findAllForClinic(clinicId: number): Promise<LifeStage[]> {
    return this.lifeStageRepository.find({ where: { clinicId } });
  }

  findOneForClinic(clinicId: number, id: number): Promise<LifeStage | null> {
    return this.lifeStageRepository.findOneBy({ clinicId, id });
  }
}
