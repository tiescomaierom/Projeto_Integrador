import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { DueStatus, getDueStatus, isFutureDate } from '../common/rules/date.rules';
import { Breed } from '../database/entities/breed.entity';
import { CareRecord } from '../database/entities/care-record.entity';
import { Pet } from '../database/entities/pet.entity';
import { Species } from '../database/entities/species.entity';
import { User } from '../database/entities/user.entity';
import { VetVisit } from '../database/entities/vet-visit.entity';
import { VisitAttachment } from '../database/entities/visit-attachment.entity';
import { WeightRecord } from '../database/entities/weight-record.entity';
import { CreatePetDto } from './dto/create-pet.dto';
import { PetView, toPetView } from './pet-view';

export interface TimelineEntry {
  id: string;
  kind: 'care' | 'weight' | 'visit';
  date: string;
  title: string;
  description: string | null;
  veterinarianName: string | null;
  // Só nas consultas: usado para baixar o PDF do atendimento
  visitId?: number;
  attachments: { id: number; visitId: number; fileName: string; sizeBytes: number }[];
}

export interface UpcomingCareItem {
  careRecordId: number;
  productName: string;
  productType: string;
  lastAppliedOn: string;
  doseNumber: number;
  dueOn: string;
  status: DueStatus;
}

const PRODUCT_TYPE_LABELS: Record<string, string> = {
  vaccine: 'Vacina',
  dewormer: 'Vermífugo',
  flea_tick: 'Antipulgas e carrapatos',
  medication: 'Medicamento',
};

@Injectable()
export class PetsService {
  constructor(
    private readonly clock: ClockService,
    @InjectRepository(Pet) private readonly pets: Repository<Pet>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Species) private readonly species: Repository<Species>,
    @InjectRepository(Breed) private readonly breeds: Repository<Breed>,
    @InjectRepository(CareRecord) private readonly careRecords: Repository<CareRecord>,
    @InjectRepository(WeightRecord) private readonly weights: Repository<WeightRecord>,
    @InjectRepository(VetVisit) private readonly visits: Repository<VetVisit>,
    @InjectRepository(VisitAttachment) private readonly attachments: Repository<VisitAttachment>,
  ) {}

  // Posse do pet (AGENTS.md §6): sempre filtra a clínica do token e, para o tutor,
  // também o dono. Pet de outra clínica ou de outro tutor responde 404, nunca 403.
  async findAccessiblePet(user: AuthUser, petId: number): Promise<Pet> {
    const pet = await this.pets.findOne({
      where: this.accessFilter(user, { id: petId }),
      relations: { species: true, breed: true },
    });
    if (!pet) {
      throw new NotFoundException('Pet não encontrado.');
    }
    return pet;
  }

  async list(user: AuthUser, tutorId?: number): Promise<PetView[]> {
    const where = this.accessFilter(
      user,
      tutorId && user.role === 'admin' ? { userId: tutorId } : {},
    );
    const pets = await this.pets.find({
      where,
      relations: { species: true, breed: true },
      order: { name: 'ASC' },
    });
    const today = this.clock.today();
    return pets.map((pet) => toPetView(pet, today));
  }

  async findOne(user: AuthUser, petId: number): Promise<PetView & { tutorName: string }> {
    const pet = await this.findAccessiblePet(user, petId);
    const tutor = await this.users.findOneBy({ id: pet.userId, clinicId: pet.clinicId });
    return { ...toPetView(pet, this.clock.today()), tutorName: tutor?.name ?? '' };
  }

  async create(clinicId: number, tutorId: number, dto: CreatePetDto): Promise<PetView> {
    const tutor = await this.users.findOneBy({ id: tutorId, clinicId, role: 'user' });
    if (!tutor) {
      throw new NotFoundException('Tutor não encontrado.');
    }

    const species = await this.species.findOneBy({ id: dto.speciesId });
    if (!species) {
      throw new BadRequestException('Espécie inválida.');
    }

    let breed: Breed | null = null;
    if (dto.breedId) {
      // Raça precisa ser da mesma clínica e da mesma espécie
      breed = await this.breeds.findOneBy({
        id: dto.breedId,
        clinicId,
        speciesId: species.id,
      });
      if (!breed) {
        throw new BadRequestException('Raça inválida para esta espécie.');
      }
    }

    if (isFutureDate(dto.birthDate, this.clock.today())) {
      throw new BadRequestException('A data de nascimento não pode ser futura.');
    }

    const isDog = species.code === 'dog';
    if (isDog && !dto.sizeCategory) {
      throw new BadRequestException('Informe o porte do cão.');
    }

    const saved = await this.pets.save(
      this.pets.create({
        clinicId,
        userId: tutor.id,
        speciesId: species.id,
        breedId: breed?.id ?? null,
        name: dto.name.trim(),
        sex: dto.sex,
        birthDate: dto.birthDate,
        birthDateIsEstimated: dto.birthDateIsEstimated ?? false,
        // Porte só existe para cães (D-011)
        sizeCategory: isDog ? (dto.sizeCategory ?? null) : null,
        neutered: dto.neutered ?? false,
        specialNeed: dto.specialNeed ?? null,
        microchipCode: dto.microchipCode ?? null,
        notes: dto.notes ?? null,
      }),
    );
    return toPetView({ ...saved, species, breed }, this.clock.today());
  }

  async timeline(user: AuthUser, petId: number): Promise<TimelineEntry[]> {
    const pet = await this.findAccessiblePet(user, petId);
    const scope = { petId: pet.id, clinicId: pet.clinicId };

    const [records, weights, visits] = await Promise.all([
      this.careRecords.find({ where: scope, relations: { product: true } }),
      this.weights.find({ where: scope }),
      this.visits.find({ where: scope }),
    ]);
    const attachments = await this.findVisitAttachments(
      pet.clinicId,
      visits.map((visit) => visit.id),
    );

    const entries: TimelineEntry[] = [
      ...records.map((record) => ({
        id: `care-${record.id}`,
        kind: 'care' as const,
        date: record.appliedOn,
        title: `${PRODUCT_TYPE_LABELS[record.product.type] ?? 'Cuidado'}: ${record.product.name}`,
        description: [
          `Dose ${record.doseNumber}`,
          record.nextDueOn ? `próxima em ${record.nextDueOn}` : null,
          record.notes,
        ]
          .filter(Boolean)
          .join(' • '),
        veterinarianName: record.veterinarianName,
        attachments: [],
      })),
      ...weights.map((weight) => ({
        id: `weight-${weight.id}`,
        kind: 'weight' as const,
        date: weight.weighedOn,
        title: `Pesagem: ${weight.weightKg.toLocaleString('pt-BR')} kg`,
        description: weight.notes,
        veterinarianName: null,
        attachments: [],
      })),
      ...visits.map((visit) => ({
        id: `visit-${visit.id}`,
        visitId: visit.id,
        kind: 'visit' as const,
        date: visit.visitedOn,
        title: visit.reason ? `Consulta: ${visit.reason}` : 'Consulta',
        description: visit.notes,
        veterinarianName: visit.veterinarianName,
        attachments: (attachments.get(visit.id) ?? []).map((file) => ({
          id: file.id,
          fileName: file.fileName,
          sizeBytes: file.sizeBytes,
          visitId: visit.id,
        })),
      })),
    ];

    // Mais recente primeiro; no mesmo dia, ordem estável pelo id
    return entries.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  }

  async listWeights(user: AuthUser, petId: number): Promise<{ date: string; weightKg: number }[]> {
    const pet = await this.findAccessiblePet(user, petId);
    const weights = await this.weights.find({
      where: { petId: pet.id, clinicId: pet.clinicId },
      order: { weighedOn: 'ASC', id: 'ASC' },
    });
    return weights.map((weight) => ({ date: weight.weighedOn, weightKg: weight.weightKg }));
  }

  // Último registro de cada produto com próxima data: o que está para vencer.
  // Registros substituídos por uma aplicação mais nova do mesmo produto não entram.
  async upcomingCare(user: AuthUser, petId: number): Promise<UpcomingCareItem[]> {
    const pet = await this.findAccessiblePet(user, petId);
    const records = await this.careRecords.find({
      where: { petId: pet.id, clinicId: pet.clinicId },
      relations: { product: true },
      order: { appliedOn: 'DESC', id: 'DESC' },
    });

    const latestByProduct = new Map<number, CareRecord>();
    records.forEach((record) => {
      if (!latestByProduct.has(record.productId)) {
        latestByProduct.set(record.productId, record);
      }
    });

    const today = this.clock.today();
    const statusOrder: DueStatus[] = ['overdue', 'due_today', 'due_soon', 'up_to_date'];
    return [...latestByProduct.values()]
      .filter((record): record is CareRecord & { nextDueOn: string } => !!record.nextDueOn)
      .map((record) => ({
        careRecordId: record.id,
        productName: record.product.name,
        productType: record.product.type,
        lastAppliedOn: record.appliedOn,
        doseNumber: record.doseNumber,
        dueOn: record.nextDueOn,
        status: getDueStatus(record.nextDueOn, today),
      }))
      .sort(
        (a, b) =>
          statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
          a.dueOn.localeCompare(b.dueOn),
      );
  }

  private accessFilter(user: AuthUser, extra: FindOptionsWhere<Pet>): FindOptionsWhere<Pet> {
    const clinicId = requireClinicId(user);
    return user.role === 'user' ? { ...extra, clinicId, userId: user.id } : { ...extra, clinicId };
  }

  private async findVisitAttachments(
    clinicId: number,
    visitIds: number[],
  ): Promise<Map<number, VisitAttachment[]>> {
    if (visitIds.length === 0) {
      return new Map();
    }
    // Só os metadados: o conteúdo do PDF não é carregado aqui
    const files = await this.attachments
      .createQueryBuilder('file')
      .select(['file.id', 'file.vetVisitId', 'file.fileName', 'file.sizeBytes'])
      .where('file.clinicId = :clinicId', { clinicId })
      .andWhere('file.vetVisitId IN (:...visitIds)', { visitIds })
      .orderBy('file.id', 'ASC')
      .getMany();
    const byVisit = new Map<number, VisitAttachment[]>();
    files.forEach((file) => {
      byVisit.set(file.vetVisitId, [...(byVisit.get(file.vetVisitId) ?? []), file]);
    });
    return byVisit;
  }
}
