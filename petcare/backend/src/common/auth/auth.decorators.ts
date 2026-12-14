import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { AuthenticatedRequest, AuthUser, Role } from './auth-user';

export const IS_PUBLIC_KEY = 'isPublic';
export const ALLOW_PENDING_PASSWORD_KEY = 'allowPendingPassword';
export const ROLES_KEY = 'roles';

// Rota sem login (ex.: dados públicos da clínica para a tela de login)
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// Rota liberada mesmo com troca de senha pendente (me e change-password)
export const AllowPendingPassword = () => SetMetadata(ALLOW_PENDING_PASSWORD_KEY, true);

// Papéis que podem chamar a rota
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new Error('CurrentUser used on a public route');
    }
    return request.user;
  },
);
