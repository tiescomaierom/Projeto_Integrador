import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Species } from '../../database/entities/species.entity';

@Injectable()
export class SpeciesService {
  constructor(
    @InjectRepository(Species)
    private readonly speciesRepository: Repository<Species>,
  ) {}

  findAll(): Promise<Species[]> {
    return this.speciesRepository.find();
  }

  findById(id: number): Promise<Species | null> {
    return this.speciesRepository.findOneBy({ id });
  }
}
