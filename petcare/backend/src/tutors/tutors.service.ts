import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ClockService } from '../common/clock/clock.service';
import { isDuplicateEntry } from '../common/database/is-duplicate-entry';
import { normalizeCpf } from '../common/rules/cpf.rules';
import { createTemporaryPassword, hashPassword } from '../common/security/password';
import { Pet } from '../database/entities/pet.entity';
import { User } from '../database/entities/user.entity';
import { toPetView, PetView } from '../pets/pet-view';
import { toUserProfile, UserProfile } from '../users/user-profile';
import { CreateTutorDto } from './dto/create-tutor.dto';
import { UpdateTutorDto } from './dto/update-tutor.dto';

export interface TutorListItem extends UserProfile {
  petsCount: number;
}

export interface TutorDetail {
  tutor: UserProfile;
  pets: PetView[];
}

export interface TutorWithTemporaryPassword {
  tutor: UserProfile;
  temporaryPassword: string;
}

const DUPLICATE_MESSAGE = 'Já existe um tutor com este CPF ou e-mail nesta clínica.';

// Tudo aqui recebe o clinicId do token (nunca do cliente) e filtra por ele
@Injectable()
export class TutorsService {
  constructor(
    private readonly clock: ClockService,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Pet) private readonly pets: Repository<Pet>,
  ) {}

  async list(clinicId: number, search?: string): Promise<TutorListItem[]> {
    const query = this.users
      .createQueryBuilder('user')
      .where('user.clinicId = :clinicId', { clinicId })
      .andWhere("user.role = 'user'")
      .orderBy('user.name', 'ASC')
      .take(100);

    const term = search?.trim();
    if (term) {
      const digits = normalizeCpf(term);
      if (digits.length === 11) {
        query.andWhere('user.cpf = :cpf', { cpf: digits });
      } else {
        query.andWhere('(user.name LIKE :term OR user.email LIKE :term)', { term: `%${term}%` });
      }
    }

    const tutors = await query.getMany();
    const counts = await this.countPets(
      clinicId,
      tutors.map((tutor) => tutor.id),
    );
    return tutors.map((tutor) => ({
      ...toUserProfile(tutor, null),
      petsCount: counts.get(tutor.id) ?? 0,
    }));
  }

  async findOne(clinicId: number, tutorId: number): Promise<TutorDetail> {
    const tutor = await this.findTutorEntity(clinicId, tutorId);
    const pets = await this.pets.find({
      where: { clinicId, userId: tutor.id },
      relations: { species: true, breed: true },
      order: { name: 'ASC' },
    });
    const today = this.clock.today();
    return {
      tutor: toUserProfile(tutor, null),
      pets: pets.map((pet) => toPetView(pet, today)),
    };
  }

  async create(clinicId: number, dto: CreateTutorDto): Promise<TutorWithTemporaryPassword> {
    const temporaryPassword = createTemporaryPassword();
    try {
      const tutor = await this.users.save(
        this.users.create({
          ...this.toColumns(dto),
          clinicId,
          role: 'user',
          passwordHash: await hashPassword(temporaryPassword),
          mustChangePassword: true,
        }),
      );
      return { tutor: toUserProfile(tutor, null), temporaryPassword };
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException(DUPLICATE_MESSAGE);
      }
      throw error;
    }
  }

  async update(clinicId: number, tutorId: number, dto: UpdateTutorDto): Promise<UserProfile> {
    const tutor = await this.findTutorEntity(clinicId, tutorId);
    try {
      await this.users.update({ id: tutor.id, clinicId }, this.toColumns(dto));
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException(DUPLICATE_MESSAGE);
      }
      throw error;
    }
    return toUserProfile(await this.findTutorEntity(clinicId, tutorId), null);
  }

  async resetPassword(clinicId: number, tutorId: number): Promise<TutorWithTemporaryPassword> {
    const tutor = await this.findTutorEntity(clinicId, tutorId);
    const temporaryPassword = createTemporaryPassword();
    await this.users.update(
      { id: tutor.id, clinicId },
      { passwordHash: await hashPassword(temporaryPassword), mustChangePassword: true },
    );
    return {
      tutor: toUserProfile({ ...tutor, mustChangePassword: true }, null),
      temporaryPassword,
    };
  }

  // Tutor de outra clínica (ou que não existe) responde 404, nunca 403
  async findTutorEntity(clinicId: number, tutorId: number): Promise<User> {
    const tutor = await this.users.findOneBy({ id: tutorId, clinicId, role: 'user' });
    if (!tutor) {
      throw new NotFoundException('Tutor não encontrado.');
    }
    return tutor;
  }

  private toColumns(dto: UpdateTutorDto): Partial<User> {
    const columns: Partial<User> = { ...dto };
    if (dto.cpf !== undefined) {
      columns.cpf = normalizeCpf(dto.cpf);
    }
    if (dto.email !== undefined) {
      columns.email = dto.email ? dto.email.trim().toLowerCase() : null;
    }
    return columns;
  }

  private async countPets(clinicId: number, tutorIds: number[]): Promise<Map<number, number>> {
    if (tutorIds.length === 0) {
      return new Map();
    }
    const rows = await this.pets
      .createQueryBuilder('pet')
      .select('pet.userId', 'userId')
      .addSelect('COUNT(*)', 'total')
      .where({ clinicId, userId: In(tutorIds) })
      .groupBy('pet.userId')
      .getRawMany<{ userId: number; total: string }>();
    return new Map(rows.map((row) => [Number(row.userId), Number(row.total)]));
  }
}
