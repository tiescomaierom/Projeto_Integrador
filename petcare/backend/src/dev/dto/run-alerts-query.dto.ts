import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { IsCalendarDate } from '../../common/validation/is-calendar-date';

export class RunAlertsQueryDto {
  @ApiPropertyOptional({ example: '2026-12-09', description: 'Simula outro dia (demonstração)' })
  @IsOptional()
  @IsCalendarDate()
  asOf?: string;

  @ApiPropertyOptional({ description: 'Sem valor, roda em todas as clínicas ativas' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  clinicId?: number;
}
