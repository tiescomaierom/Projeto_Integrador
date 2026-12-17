import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Breed } from '../../database/entities/breed.entity';

@Injectable()
export class BreedsService {
  constructor(
    @InjectRepository(Breed)
    private readonly breedRepository: Repository<Breed>,
  ) {}

  findAllForClinic(clinicId: number): Promise<Breed[]> {
    return this.breedRepository.find({ where: { clinicId } });
  }

  findOneForClinic(clinicId: number, id: number): Promise<Breed | null> {
    return this.breedRepository.findOneBy({ clinicId, id });
  }
}
