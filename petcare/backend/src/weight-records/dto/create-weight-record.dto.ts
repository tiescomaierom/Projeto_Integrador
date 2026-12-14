import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { IsCalendarDate } from '../../common/validation/is-calendar-date';

export class CreateWeightRecordDto {
  @ApiProperty({ example: '2026-12-01' })
  @IsCalendarDate()
  weighedOn!: string;

  @ApiProperty({ example: 12.4, description: 'Entre 0,05 e 150 kg' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.05)
  @Max(150)
  weightKg!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
