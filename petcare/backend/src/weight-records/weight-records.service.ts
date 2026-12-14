import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { isFutureDate } from '../common/rules/date.rules';
import { WeightRecord } from '../database/entities/weight-record.entity';
import { PetsService } from '../pets/pets.service';
import { CreateWeightRecordDto } from './dto/create-weight-record.dto';

@Injectable()
export class WeightRecordsService {
  constructor(
    private readonly clock: ClockService,
    private readonly petsService: PetsService,
    @InjectRepository(WeightRecord) private readonly weights: Repository<WeightRecord>,
  ) {}

  async create(user: AuthUser, petId: number, dto: CreateWeightRecordDto): Promise<WeightRecord> {
    const pet = await this.petsService.findAccessiblePet(user, petId);
    if (isFutureDate(dto.weighedOn, this.clock.today())) {
      throw new BadRequestException('A data da pesagem não pode ser futura.');
    }
    return this.weights.save(
      this.weights.create({
        clinicId: pet.clinicId,
        petId: pet.id,
        weighedOn: dto.weighedOn,
        weightKg: dto.weightKg,
        notes: dto.notes?.trim() || null,
      }),
    );
  }
}
