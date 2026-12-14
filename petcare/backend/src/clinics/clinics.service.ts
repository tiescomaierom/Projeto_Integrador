import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { isDuplicateEntry } from '../common/database/is-duplicate-entry';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { UpdateClinicProfileDto } from './dto/update-clinic-profile.dto';
import { deleteSignatureFile, readSignatureFile, saveSignatureFile } from './signature-storage';
import { checkSignatureFile } from './signature.rules';

export interface PublicClinic {
  slug: string;
  name: string;
  logoPath: string | null;
}

export interface ClinicProfile {
  clinic: Omit<Clinic, 'isTemplate' | 'isActive' | 'createdAt'>;
  veterinarian: Pick<User, 'name' | 'crmv' | 'crmvState' | 'specialties'> & {
    hasSignature: boolean;
  };
}

@Injectable()
export class ClinicsService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Clinic) private readonly clinics: Repository<Clinic>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  // Só clínicas ativas e que não sejam a clínica-modelo; o resto é 404
  async findPublicBySlug(slug: string): Promise<PublicClinic> {
    const clinic = await this.clinics.findOneBy({ slug, isActive: true, isTemplate: false });
    if (!clinic) {
      throw new NotFoundException('Clínica não encontrada.');
    }
    return { slug: clinic.slug, name: clinic.name, logoPath: clinic.logoPath };
  }

  async getProfile(authUser: AuthUser): Promise<ClinicProfile> {
    const clinicId = requireClinicId(authUser);
    const [clinic, veterinarian] = await Promise.all([
      this.clinics.findOneBy({ id: clinicId }),
      this.users.findOneBy({ id: authUser.id, clinicId }),
    ]);
    if (!clinic || !veterinarian) {
      throw new NotFoundException();
    }
    return this.toProfile(clinic, veterinarian);
  }

  async updateProfile(authUser: AuthUser, dto: UpdateClinicProfileDto): Promise<ClinicProfile> {
    const clinicId = requireClinicId(authUser);
    try {
      if (dto.clinic && Object.keys(dto.clinic).length > 0) {
        await this.clinics.update({ id: clinicId }, { ...dto.clinic });
      }
      if (dto.veterinarian && Object.keys(dto.veterinarian).length > 0) {
        // O "veterinário responsável" é o próprio admin logado
        await this.users.update({ id: authUser.id, clinicId }, { ...dto.veterinarian });
      }
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('Este CNPJ já está cadastrado em outra clínica.');
      }
      throw error;
    }
    return this.getProfile(authUser);
  }

  private get uploadsDir(): string {
    return this.config.get<string>('UPLOADS_DIR') ?? './uploads';
  }

  // Assinatura ou carimbo do veterinário responsável (o admin logado), só PNG
  async saveSignature(authUser: AuthUser, content?: Buffer): Promise<ClinicProfile> {
    const clinicId = requireClinicId(authUser);
    if (!content) {
      throw new BadRequestException('Envie o arquivo PNG da assinatura.');
    }
    const check = checkSignatureFile(content);
    if (check === 'too_large') {
      throw new BadRequestException('A assinatura deve ter no máximo 512 KB.');
    }
    if (check !== 'ok') {
      throw new BadRequestException('A assinatura deve ser uma imagem PNG.');
    }
    const admin = await this.users.findOneBy({ id: authUser.id, clinicId });
    if (!admin) {
      throw new NotFoundException();
    }
    const name = await saveSignatureFile(this.uploadsDir, content);
    await this.users.update({ id: admin.id, clinicId }, { signaturePath: name });
    await deleteSignatureFile(this.uploadsDir, admin.signaturePath);
    return this.getProfile(authUser);
  }

  async getSignature(authUser: AuthUser): Promise<Buffer> {
    const clinicId = requireClinicId(authUser);
    const admin = await this.users.findOneBy({ id: authUser.id, clinicId });
    const content = await readSignatureFile(this.uploadsDir, admin?.signaturePath ?? null);
    if (!content) {
      throw new NotFoundException('Assinatura não encontrada.');
    }
    return content;
  }

  private toProfile(clinic: Clinic, veterinarian: User): ClinicProfile {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { isTemplate, isActive, createdAt, ...publicFields } = clinic;
    return {
      clinic: publicFields,
      veterinarian: {
        name: veterinarian.name,
        crmv: veterinarian.crmv,
        crmvState: veterinarian.crmvState,
        specialties: veterinarian.specialties,
        hasSignature: !!veterinarian.signaturePath,
      },
    };
  }
}
