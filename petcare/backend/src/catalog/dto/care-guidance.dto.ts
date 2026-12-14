import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SIZE_CATEGORIES, SizeCategory } from './catalog.dto';

const SOURCE_DESCRIPTION =
  'Obrigatória: de onde vem a informação (planilha de curadoria, diretriz, etc.). Nunca inventar.';

// Todo item de orientação (protocolo, estágio de vida, ração) exige fonte (AGENTS.md §1)
export class CreateLifeStageDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speciesId!: number;

  @ApiPropertyOptional({ enum: SIZE_CATEGORIES, description: 'Vazio = qualquer porte' })
  @IsOptional()
  @IsIn(SIZE_CATEGORIES)
  sizeCategory?: SizeCategory | null;

  @ApiProperty({ example: 'Filhote' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiProperty({ example: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(600)
  minAgeMonths!: number;

  @ApiPropertyOptional({ description: 'Vazio = sem limite' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(600)
  maxAgeMonths?: number | null;

  @ApiProperty({ description: SOURCE_DESCRIPTION })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  @Matches(/\S/, { message: 'Informe a fonte da informação.' })
  sourceReference!: string;
}

export class CreateCareProtocolDto {
  @ApiProperty({ description: 'Produto do catálogo da clínica' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speciesId!: number;

  @ApiProperty({ example: 42, description: 'Idade mínima, em dias' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(65000)
  minAgeDays!: number;

  @ApiPropertyOptional({ description: 'Idade máxima, em dias (vazio = sem limite)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(65000)
  maxAgeDays?: number | null;

  @ApiProperty()
  @IsBoolean()
  isCore!: boolean;

  @ApiProperty({ example: 1, description: 'Quantidade de aplicações da série inicial' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  seriesDoses!: number;

  @ApiPropertyOptional({ description: 'Dias entre as aplicações da série' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  seriesIntervalDays?: number | null;

  @ApiPropertyOptional({ description: 'Dias até o reforço (vazio = sem reforço)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  boosterIntervalDays?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;

  @ApiProperty({ description: SOURCE_DESCRIPTION })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  @Matches(/\S/, { message: 'Informe a fonte da informação.' })
  sourceReference!: string;
}

export class CreateFoodTypeDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speciesId!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  lifeStageId?: number | null;

  @ApiPropertyOptional({ enum: SIZE_CATEGORIES })
  @IsOptional()
  @IsIn(SIZE_CATEGORIES)
  sizeCategory?: SizeCategory | null;

  @ApiPropertyOptional({ example: 'Pele sensível' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  specialNeed?: string | null;

  @ApiProperty({ example: 'Ração super premium para filhotes (tipo, nunca marca)' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  feedingNotes?: string | null;

  @ApiProperty({ description: SOURCE_DESCRIPTION })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  @Matches(/\S/, { message: 'Informe a fonte da informação.' })
  sourceReference!: string;
}
