import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CatalogCloneService, CatalogCloneSummary } from '../clinics/catalog-clone.service';
import { isDuplicateEntry } from '../common/database/is-duplicate-entry';
import { createTemporaryPassword, hashPassword } from '../common/security/password';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { toUserProfile, UserProfile } from '../users/user-profile';
import { CreateAdminDto } from './dto/create-admin.dto';
import { CreateClinicDto } from './dto/create-clinic.dto';

// Slugs que colidiriam com rotas do site ou da API (AGENTS.md §1)
export const RESERVED_SLUGS = [
  'admin',
  'dev',
  'api',
  'login',
  'c',
  'guia',
  'catalogo-base',
  'tutor',
  'clinica',
  'trocar-senha',
  'assets',
];

export interface AccountWithTemporaryPassword {
  user: UserProfile;
  // Mostrada uma única vez; só o hash fica no banco
  temporaryPassword: string;
}

@Injectable()
export class DevService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly catalogClone: CatalogCloneService,
    @InjectRepository(Clinic) private readonly clinics: Repository<Clinic>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  listClinics(): Promise<Clinic[]> {
    return this.clinics.find({ order: { createdAt: 'DESC' } });
  }

  async createClinic(
    dto: CreateClinicDto,
  ): Promise<Clinic & { catalog: CatalogCloneSummary | null }> {
    if (RESERVED_SLUGS.includes(dto.slug)) {
      throw new BadRequestException('Este slug é reservado pelo sistema.');
    }
    try {
      // Clínica e clone do catálogo na mesma transação: ou nasce completa, ou não nasce
      return await this.dataSource.transaction(async (manager) => {
        const clinic = await manager.save(
          manager.create(Clinic, { slug: dto.slug, name: dto.name }),
        );
        const catalog =
          dto.cloneBaseCatalog === false ? null : await this.catalogClone.clone(manager, clinic.id);
        return { ...clinic, catalog };
      });
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('Já existe uma clínica com este slug.');
      }
      throw error;
    }
  }

  async setClinicActive(clinicId: number, isActive: boolean): Promise<Clinic> {
    const clinic = await this.findClinic(clinicId);
    await this.clinics.update(clinic.id, { isActive });
    return { ...clinic, isActive };
  }

  async createAdmin(clinicId: number, dto: CreateAdminDto): Promise<AccountWithTemporaryPassword> {
    const clinic = await this.findClinic(clinicId);
    const temporaryPassword = createTemporaryPassword();
    try {
      const admin = await this.users.save(
        this.users.create({
          clinicId: clinic.id,
          name: dto.name,
          email: dto.email.toLowerCase(),
          role: 'admin',
          passwordHash: await hashPassword(temporaryPassword),
          mustChangePassword: true,
        }),
      );
      return { user: toUserProfile(admin, clinic), temporaryPassword };
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('Este e-mail já está cadastrado nesta clínica.');
      }
      throw error;
    }
  }

  async resetAdminPassword(userId: number): Promise<AccountWithTemporaryPassword> {
    const admin = await this.users.findOne({
      where: { id: userId, role: 'admin' },
      relations: { clinic: true },
    });
    if (!admin) {
      throw new NotFoundException();
    }
    const temporaryPassword = createTemporaryPassword();
    await this.users.update(admin.id, {
      passwordHash: await hashPassword(temporaryPassword),
      mustChangePassword: true,
    });
    return { user: toUserProfile({ ...admin, mustChangePassword: true }), temporaryPassword };
  }

  // Só contagens: o dev não acessa pets nem registros clínicos
  async overview(): Promise<{
    clinics: { total: number; active: number };
    admins: number;
    tutors: number;
  }> {
    const [total, active, admins, tutors] = await Promise.all([
      this.clinics.countBy({ isTemplate: false }),
      this.clinics.countBy({ isTemplate: false, isActive: true }),
      this.users.countBy({ role: 'admin' }),
      this.users.countBy({ role: 'user' }),
    ]);
    return { clinics: { total, active }, admins, tutors };
  }

  private async findClinic(clinicId: number): Promise<Clinic> {
    const clinic = await this.clinics.findOneBy({ id: clinicId, isTemplate: false });
    if (!clinic) {
      throw new NotFoundException('Clínica não encontrada.');
    }
    return clinic;
  }
}
