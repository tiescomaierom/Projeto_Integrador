import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthUser, JwtPayload } from '../common/auth/auth-user';
import { isValidCpf, normalizeCpf } from '../common/rules/cpf.rules';
import { ClockService } from '../common/clock/clock.service';
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from '../common/security/password';
import { Clinic } from '../database/entities/clinic.entity';
import { User } from '../database/entities/user.entity';
import { toUserProfile, UserProfile } from '../users/user-profile';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly clock: ClockService,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Clinic) private readonly clinics: Repository<Clinic>,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.findLoginUser(dto);
    // Sem usuário, compara com um hash qualquer: o tempo de resposta não revela quem existe
    const passwordMatches = await verifyPassword(
      dto.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    // Mesmo 401 para clínica inexistente/inativa, usuário inexistente e senha errada
    if (!user || !passwordMatches || !user.isActive) {
      throw new UnauthorizedException('E-mail, CPF ou senha incorretos.');
    }

    return this.buildLoginResponse(user);
  }

  async getProfile(authUser: AuthUser): Promise<UserProfile> {
    const user = await this.users.findOne({
      where: { id: authUser.id },
      relations: { clinic: true },
    });
    if (!user) {
      throw new NotFoundException();
    }
    return toUserProfile(user);
  }

  async changePassword(authUser: AuthUser, dto: ChangePasswordDto): Promise<LoginResponse> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.clinic', 'clinic')
      .where('user.id = :id', { id: authUser.id })
      .getOne();
    if (!user || !(await verifyPassword(dto.currentPassword, user.passwordHash))) {
      throw new BadRequestException('A senha atual está incorreta.');
    }
    if (dto.newPassword === dto.currentPassword) {
      throw new BadRequestException('A nova senha precisa ser diferente da atual.');
    }

    user.passwordHash = await hashPassword(dto.newPassword);
    user.mustChangePassword = false;
    user.passwordChangedAt = this.clock.now();
    await this.users.update(user.id, {
      passwordHash: user.passwordHash,
      mustChangePassword: false,
      passwordChangedAt: user.passwordChangedAt,
    });

    // Novo token, já sem a pendência de troca
    return this.buildLoginResponse(user);
  }

  private async findLoginUser(dto: LoginDto): Promise<User | null> {
    const identifier = dto.identifier.trim();
    const isEmail = identifier.includes('@');
    if (!isEmail && !isValidCpf(identifier)) {
      return null;
    }

    const query = this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.clinic', 'clinic');

    if (isEmail) {
      query.where('LOWER(user.email) = :email', { email: identifier.toLowerCase() });
    } else {
      query.where('user.cpf = :cpf', { cpf: normalizeCpf(identifier) });
    }

    if (!dto.clinicSlug) {
      // Sem slug: só o dev, que não pertence a nenhuma clínica
      return query.andWhere('user.clinicId IS NULL').andWhere("user.role = 'dev'").getOne();
    }

    const clinic = await this.clinics.findOneBy({
      slug: dto.clinicSlug,
      isActive: true,
      isTemplate: false,
    });
    if (!clinic) {
      return null;
    }
    return query
      .andWhere('user.clinicId = :clinicId', { clinicId: clinic.id })
      .andWhere("user.role IN ('admin', 'user')")
      .getOne();
  }

  private async buildLoginResponse(user: User): Promise<LoginResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      role: user.role,
      clinicId: user.clinicId,
      mcp: user.mustChangePassword,
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: toUserProfile(user),
    };
  }
}
