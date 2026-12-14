import { maskCpf } from '../common/rules/cpf.rules';
import type { Clinic } from '../database/entities/clinic.entity';
import type { User } from '../database/entities/user.entity';

// Formato de usuário que sai da API: sem hash de senha e com CPF mascarado
export interface UserProfile {
  id: number;
  name: string;
  role: User['role'];
  email: string | null;
  cpf: string | null;
  whatsapp: string | null;
  address: string | null;
  notifyVaccineWhatsapp: boolean;
  notifyVisitEmail: boolean;
  crmv: string | null;
  crmvState: string | null;
  specialties: string | null;
  mustChangePassword: boolean;
  isActive: boolean;
  createdAt: Date;
  clinic: { slug: string; name: string } | null;
}

export const toUserProfile = (user: User, clinic: Clinic | null = user.clinic): UserProfile => ({
  id: user.id,
  name: user.name,
  role: user.role,
  email: user.email,
  cpf: maskCpf(user.cpf),
  whatsapp: user.whatsapp,
  address: user.address,
  notifyVaccineWhatsapp: user.notifyVaccineWhatsapp,
  notifyVisitEmail: user.notifyVisitEmail,
  crmv: user.crmv,
  crmvState: user.crmvState,
  specialties: user.specialties,
  mustChangePassword: user.mustChangePassword,
  isActive: user.isActive,
  createdAt: user.createdAt,
  clinic: clinic ? { slug: clinic.slug, name: clinic.name } : null,
});
