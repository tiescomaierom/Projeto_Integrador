import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SIZE_CATEGORIES, SizeCategory } from '../../catalog/dto/catalog.dto';
import { IsCalendarDate } from '../../common/validation/is-calendar-date';

export class CreatePetDto {
  @ApiProperty({ example: 'Thor' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name!: string;

  @ApiProperty({ description: 'No MVP o wizard envia sempre a espécie cão' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speciesId!: number;

  @ApiPropertyOptional({ description: 'Opcional quando a raça não está no catálogo' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  breedId?: number | null;

  @ApiProperty({ enum: ['male', 'female'] })
  @IsIn(['male', 'female'])
  sex!: 'male' | 'female';

  @ApiProperty({ example: '2023-04-12' })
  @IsCalendarDate()
  birthDate!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  birthDateIsEstimated?: boolean;

  @ApiPropertyOptional({ enum: SIZE_CATEGORIES, description: 'Obrigatório para cães' })
  @IsOptional()
  @IsIn(SIZE_CATEGORIES)
  sizeCategory?: SizeCategory | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  neutered?: boolean;

  @ApiPropertyOptional({ example: 'Pele sensível' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  specialNeed?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(30)
  microchipCode?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}
