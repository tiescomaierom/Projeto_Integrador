import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CareProtocol } from '../../database/entities/care-protocol.entity';

@Injectable()
export class CareProtocolsService {
  constructor(
    @InjectRepository(CareProtocol)
    private readonly careProtocolRepository: Repository<CareProtocol>,
  ) {}

  findAllForClinic(clinicId: number): Promise<CareProtocol[]> {
    return this.careProtocolRepository.find({ where: { clinicId } });
  }

  findOneForClinic(clinicId: number, id: number): Promise<CareProtocol | null> {
    return this.careProtocolRepository.findOneBy({ clinicId, id });
  }
}
