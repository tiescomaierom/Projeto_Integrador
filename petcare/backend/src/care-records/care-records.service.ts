import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { isFutureDate } from '../common/rules/date.rules';
import { CareProduct } from '../database/entities/care-product.entity';
import { suggestNextDueDate } from '../care-plan/care-plan.rules';
import { CareProtocol } from '../database/entities/care-protocol.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { PetsService } from '../pets/pets.service';
import { CreateCareRecordDto } from './dto/create-care-record.dto';

@Injectable()
export class CareRecordsService {
  constructor(
    private readonly clock: ClockService,
    private readonly petsService: PetsService,
    @InjectRepository(CareRecord) private readonly records: Repository<CareRecord>,
    @InjectRepository(CareProduct) private readonly products: Repository<CareProduct>,
    @InjectRepository(CareProtocol) private readonly protocols: Repository<CareProtocol>,
  ) {}

  async create(user: AuthUser, petId: number, dto: CreateCareRecordDto): Promise<CareRecord> {
    // Pet precisa ser da clínica do token (senão 404)
    const pet = await this.petsService.findAccessiblePet(user, petId);

    // Produto só do catálogo da própria clínica e ativo
    const product = await this.products.findOneBy({
      id: dto.productId,
      clinicId: pet.clinicId,
      isActive: true,
    });
    if (!product) {
      throw new BadRequestException('Produto inválido para esta clínica.');
    }

    if (isFutureDate(dto.appliedOn, this.clock.today())) {
      throw new BadRequestException('A data de aplicação não pode ser futura.');
    }
    if (dto.nextDueOn && dto.nextDueOn <= dto.appliedOn) {
      throw new BadRequestException('A próxima data deve ser depois da aplicação.');
    }

    // A data confirmada pelo veterinário prevalece; sem ela, usa a sugerida pelo protocolo
    // da clínica para a espécie do pet (se existir).
    let nextDueOn = dto.nextDueOn ?? null;
    if (!nextDueOn) {
      const protocol = await this.protocols.findOneBy({
        clinicId: pet.clinicId,
        speciesId: pet.speciesId,
        productId: product.id,
      });
      nextDueOn = protocol ? suggestNextDueDate(protocol, dto.doseNumber, dto.appliedOn) : null;
    }

    return this.records.save(
      this.records.create({
        clinicId: pet.clinicId,
        petId: pet.id,
        productId: product.id,
        appliedOn: dto.appliedOn,
        doseNumber: dto.doseNumber,
        nextDueOn,
        batchNumber: dto.batchNumber?.trim() || null,
        veterinarianName: dto.veterinarianName?.trim() || null,
        notes: dto.notes?.trim() || null,
      }),
    );
  }
}
