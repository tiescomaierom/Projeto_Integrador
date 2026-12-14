import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CareProduct } from '../../database/entities/care-product.entity';

@Injectable()
export class CareProductsService {
  constructor(
    @InjectRepository(CareProduct)
    private readonly careProductRepository: Repository<CareProduct>,
  ) {}

  findAllForClinic(clinicId: number): Promise<CareProduct[]> {
    return this.careProductRepository.find({ where: { clinicId } });
  }

  findOneForClinic(clinicId: number, id: number): Promise<CareProduct | null> {
    return this.careProductRepository.findOneBy({ clinicId, id });
  }
}
