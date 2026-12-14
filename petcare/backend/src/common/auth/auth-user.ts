import { NotFoundException } from '@nestjs/common';
import type { Request } from 'express';

export type Role = 'dev' | 'admin' | 'user';

// Usuário autenticado, montado pelo AuthGuard a partir do token e do banco
export interface AuthUser {
  id: number;
  role: Role;
  clinicId: number | null;
  mustChangePassword: boolean;
}

export type AuthenticatedRequest = Request & { user?: AuthUser };

// Conteúdo do JWT: só o mínimo (AGENTS.md §6)
export interface JwtPayload {
  sub: number;
  role: Role;
  clinicId: number | null;
  mcp: boolean;
}

// Toda rota de clínica usa o clinicId do token, nunca o do cliente
export const requireClinicId = (user: AuthUser): number => {
  if (user.clinicId === null) {
    throw new NotFoundException();
  }
  return user.clinicId;
};
