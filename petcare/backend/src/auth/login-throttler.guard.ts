import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

// Limita tentativas por IP + identificador + clínica (AGENTS.md §6),
// sem bloquear outras pessoas que usam a mesma rede
@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(request: Record<string, unknown>): Promise<string> {
    const body = (request.body ?? {}) as { identifier?: unknown; clinicSlug?: unknown };
    const user = request.user as { id?: number } | undefined;
    const identifier = typeof body.identifier === 'string' ? body.identifier.toLowerCase() : '';
    const slug = typeof body.clinicSlug === 'string' ? body.clinicSlug : '';
    return `${String(request.ip)}:${user?.id ?? identifier}:${slug}`;
  }
}
