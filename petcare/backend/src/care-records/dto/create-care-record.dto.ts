import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { IsCalendarDate } from '../../common/validation/is-calendar-date';

export class CreateCareRecordDto {
  @ApiProperty({ description: 'Produto do catálogo da clínica' })
  @IsInt()
  @Min(1)
  productId!: number;

  @ApiProperty({ example: '2026-12-01' })
  @IsCalendarDate()
  appliedOn!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  doseNumber!: number;

  @ApiPropertyOptional({ example: '2026-12-22', description: 'Próxima data confirmada' })
  @IsOptional()
  @IsCalendarDate()
  nextDueOn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  batchNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  veterinarianName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
