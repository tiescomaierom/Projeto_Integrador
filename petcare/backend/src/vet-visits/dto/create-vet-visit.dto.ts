import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { IsCalendarDate } from '../../common/validation/is-calendar-date';

// Enviado como multipart/form-data, junto com a receita em PDF (campo "prescription")
export class CreateVetVisitDto {
  @ApiProperty({ example: '2026-12-01' })
  @IsCalendarDate()
  visitedOn!: string;

  @ApiPropertyOptional({ example: 'Consulta de rotina' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  reason?: string;

  @ApiProperty({ description: 'Descrição do que foi feito no atendimento (D-015)' })
  @IsString()
  @MinLength(3)
  @MaxLength(5000)
  notes!: string;

  @ApiProperty({ example: 'Dra. Ana Souza' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  veterinarianName!: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Receita (PDF, até 2 MB)' })
  prescription?: unknown;
}
