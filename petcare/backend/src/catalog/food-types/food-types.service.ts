import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FoodType } from '../../database/entities/food-type.entity';

@Injectable()
export class FoodTypesService {
  constructor(
    @InjectRepository(FoodType)
    private readonly foodTypeRepository: Repository<FoodType>,
  ) {}

  findAllForClinic(clinicId: number): Promise<FoodType[]> {
    return this.foodTypeRepository.find({ where: { clinicId } });
  }

  findOneForClinic(clinicId: number, id: number): Promise<FoodType | null> {
    return this.foodTypeRepository.findOneBy({ clinicId, id });
  }
}
